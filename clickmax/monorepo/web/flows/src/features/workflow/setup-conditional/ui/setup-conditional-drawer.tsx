import type {
  Conditional,
  ConditionalStepSchema,
  TagAppliedConditionalStep,
} from '@clickmax/flows-sdk'
import NiceModal from '@ebay/nice-modal-react'
import { Fragment, useCallback, useEffect, useRef } from 'react'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { BaseStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { useSheet } from '@/shared/lib/hooks/use-sheet'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import DashedButton from '@/shared/ui/dashed-button'
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/ui/select'
import { Sheet, SheetContent, SheetLabel, SheetTitle } from '@/shared/ui/sheet'
import { ConditionalActionsButton } from './conditional-actions'
import { ConditionalForm } from './conditional-form'

const initialConditional: TagAppliedConditionalStep = {
  type: 'tagApplied',
  tagId: '',
}

export const SetupConditionalDrawer = NiceModal.create(({ stepId }: BaseStepDrawer) => {
  const { getStepById, updateConditionalStep } = useWorkflowStep()
  const { close, visible } = useSheet()
  const step = getStepById<ConditionalStepSchema>(stepId)

  const hasInit = useRef(false)

  const handleAddConditional = useCallback(
    (conditional: Conditional) => {
      const statements = [...(step?.input?.statements ?? []), conditional]
      updateConditionalStep(stepId, { input: { statements } })
    },

    [step, stepId],
  )

  function handleSelectModeChange(mode: 'AND' | 'OR') {
    if (!step) return

    updateConditionalStep(stepId, { input: { mode } })
  }

  useEffect(() => {
    if (hasInit.current) {
      if (!step?.input?.statements) {
        handleSelectModeChange('AND')
        handleAddConditional(initialConditional)
      }
    }

    hasInit.current = true
  }, [stepId])

  const { t } = useLocalTranslation('workflowFeatures.setupConditional.setupDrawer')

  return (
    <Sheet open={visible} onOpenChange={close}>
      <SheetContent>
        <SheetTitle>{t('title')}</SheetTitle>
        <div className="mt-12 flex items-center space-x-2">
          <SheetLabel className="mb-0 flex-shrink-0">{t('label')}</SheetLabel>

          <Select
            value={step?.input?.mode ?? undefined}
            onValueChange={(value) => handleSelectModeChange(value as 'AND' | 'OR')}
          >
            <SelectTrigger variant="underline" size="default" className="w-full px-0">
              <SelectValue
                placeholder={t('placeholder')}
                defaultValue={step?.input?.mode ?? undefined}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="AND">{t('allRulesApply')}</SelectItem>
                <SelectItem value="OR">{t('someRulesApply')}</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-6 py-6">
          {step && (
            <ConditionalForm
              step={step as ConditionalStepSchema}
              handleAddConditional={handleAddConditional}
            />
          )}

          <DashedButton
            onClick={() => handleAddConditional(initialConditional)}
            title={t('addConditional')}
          />
        </div>

        {step && (
          <Fragment>
            <ConditionalActionsButton
              key="true"
              stepId={step?.id || ''}
              title={t('target.trueTitle')}
              buttonName={t('target.buttonName')}
              type="true"
            />

            <ConditionalActionsButton
              key="false"
              stepId={step?.id || ''}
              title={t('target.falseTitle')}
              buttonName={t('target.buttonName')}
              type="false"
            />
          </Fragment>
        )}
      </SheetContent>
    </Sheet>
  )
})
