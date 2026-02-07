import type {
  BelongsToListConditionalStep,
  Conditional,
  ConditionalStepSchema,
  MatchLeadAttributeConditionalStep,
  TagAppliedConditionalStep,
} from '@clickmax/flows-sdk'
import type React from 'react'
import { useEffect, useState } from 'react'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Copy, Trash } from '@/shared/ui/icons'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
// import { MatchLeadAttribute } from './conditional-form-match-lead-attribute'
// import { MatchOffer } from './conditional-form-match-offer'
// import { MatchReply } from './conditional-form-match-reply'
// import { MatchStateVariable } from './conditional-form-match-state-variable'
// import { PageVisited } from './conditional-form-page-visited'
import { BelongsToList } from './conditional-form-belongs-list'
import { MatchLeadAttribute } from './conditional-form-match-lead-attribute'
import { TagApplied } from './conditional-form-tag-applied'

// export const ConditionalType: Record<Conditional['type'], string> = {

export const ConditionalType: Record<any, string> = {
  tagApplied: 'Etiqueta',
  belongsToList: 'Lista',
  matchLeadAttribute: 'Atributo de Lead',
  // matchOffer: 'Compra de produto',
  // matchReply: 'Resposta do usuário',
  // matchStateVariable: 'Variável do fluxo',
  // pageVisited: 'Página visitada',
}

const conditionalComponents: Partial<
  Record<
    Conditional['type'],
    ({
      conditional,
      onChange,
    }: {
      conditional: Conditional
      onChange: (updatedData: Partial<Conditional>) => void
    }) => React.JSX.Element
  >
> = {
  tagApplied: ({ conditional, onChange }) => (
    <TagApplied
      data={conditional as TagAppliedConditionalStep}
      onChange={(updatedData) => onChange(updatedData)}
    />
  ),
  belongsToList: ({ conditional, onChange }) => (
    <BelongsToList
      data={conditional as BelongsToListConditionalStep}
      onChange={(updatedData) => onChange(updatedData)}
    />
  ),
  matchLeadAttribute: ({ conditional, onChange }) => (
    <MatchLeadAttribute
      data={conditional as MatchLeadAttributeConditionalStep}
      onChange={(updatedData) => onChange(updatedData)}
    />
  ),
  // matchOffer: ({ conditional, onChange }) => (
  //   <MatchOffer
  //     data={conditional as MatchOfferConditionalStep}
  //     onChange={(updatedData) => onChange(updatedData)}
  //   />
  // ),
  // matchReply: ({ conditional, onChange }) => (
  //   <MatchReply
  //     data={conditional as MatchReplyConditionalStep}
  //     onChange={(updatedData) => onChange(updatedData)}
  //   />
  // ),
  // matchStateVariable: ({ conditional, onChange }) => (
  //   <MatchStateVariable
  //     data={conditional as MatchStateVariableConditionalStep}
  //     onChange={(updatedData) => onChange(updatedData)}
  //   />
  // ),
  // pageVisited: ({ conditional, onChange }) => (
  //   <PageVisited
  //     data={conditional as PageVisitedConditionalStep}
  //     onChange={(updatedData) => onChange(updatedData)}
  //   />
  // ),
}

interface ConditionalFormProps {
  step: ConditionalStepSchema
  handleAddConditional(conditional: Conditional): void
}

export function ConditionalForm({ step, handleAddConditional }: ConditionalFormProps) {
  const { updateConditionalStep } = useWorkflowStep()
  const [statements, setStatements] = useState<Conditional[]>(step.input?.statements ?? [])

  useEffect(() => {
    setStatements(step.input?.statements?.length ? step.input?.statements : [])
  }, [step])

  const handleSelectChange = (index: number, selectedType: Conditional['type']) => {
    const updatedStatements = [...statements]
    updatedStatements[index] = { type: selectedType } as Conditional

    setStatements(updatedStatements)
    updateConditionalStep(step.id, {
      input: { statements: updatedStatements },
    })
  }

  const handleConditionalChange = (index: number, updatedConditional: Partial<Conditional>) => {
    const updatedStatements = [...statements]
    updatedStatements[index] = {
      ...updatedStatements[index],
      ...updatedConditional,
    } as Conditional

    setStatements(updatedStatements)
    updateConditionalStep(step.id, {
      input: { statements: updatedStatements },
    })
  }

  const handleRemoveConditional = (conditional: Conditional) => {
    const newStatements = step.input.statements.filter((s) => s !== conditional)

    updateConditionalStep(step.id, {
      input: { statements: newStatements },
    })
  }

  const { t } = useLocalTranslation('workflowFeatures.setupConditional.conditionalForm')

  return (
    <div className="flex flex-col gap-8">
      {statements.map((statement, index) => {
        const Component = conditionalComponents[statement.type]
        if (!Component) return null
        return (
          <div key={`${statement.type}-${index}`}>
            {index > 0 && (
              <div className="mb-8 flex items-center">
                <span className="block h-[1px] w-full bg-gray-300" />
                <span className="block w-10 min-w-10 rounded-lg bg-[#0000FF] py-2 text-center font-semibold text-sm text-white leading-none">
                  {t(step.input?.mode === 'AND' ? 'and' : 'or')}
                </span>
                <span className="block h-[1px] w-full bg-gray-300" />
              </div>
            )}
            <div className="flex w-full items-center justify-between">
              <div className="w-full">
                <Select
                  value={statement.type}
                  onValueChange={(value) => handleSelectChange(index, value as Conditional['type'])}
                >
                  <SelectTrigger>
                    <SelectValue placeholder={t('placeholder')} />
                  </SelectTrigger>

                  <SelectContent>
                    <SelectGroup>
                      {Object.entries(ConditionalType).map(([key, value]) => (
                        <SelectItem key={key} value={key}>
                          {value}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>

                <Component
                  conditional={statement}
                  onChange={(updatedConditional: Partial<Conditional>) =>
                    handleConditionalChange(index, updatedConditional)
                  }
                />
              </div>

              <div className="flex flex-col gap-3 pl-4 text-gray-500">
                {index > 0 && (
                  <button
                    type="button"
                    className=""
                    onClick={() => handleAddConditional({ ...statement })}
                  >
                    <Copy />
                  </button>
                )}
                {index > 0 && (
                  <button
                    type="button"
                    className="text-gray-500"
                    onClick={() => handleRemoveConditional(statement)}
                  >
                    <Trash />
                  </button>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
