import { SelectTag } from '@/entities/tag/ui/select-tag'
import { updateImportedConditionals } from '@/entities/workflow/lib/step-helpers/conditional'
import { normalizeTriggerTagId } from '@/entities/workflow/lib/step-helpers/trigger'
import type { ImportStepProps } from '@/features/workflow/import-flow/model/import-steps-helpers'
import { useImportFlowStepData } from '@/features/workflow/import-flow/model/use-import-flow-step-data'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { AppLink } from '@/shared/ui/app-link'

export function SelectTagStep(props: ImportStepProps<'tag'>) {
  const {
    summaryData,
    importStep,
    setData,
    updateWorkflow,
    workflowActions: { updateTriggerStep, updateConditionalStep },
  } = useImportFlowStepData(props)

  function handleSelect(tagId: string) {
    setData(tagId)
    updateWorkflow((step) => {
      const { id, type, input } = step

      switch (type) {
        case 'trigger':
          return updateTriggerStep(id, {
            triggerEventMatch: { tagId: normalizeTriggerTagId(tagId) },
          })
        case 'conditional': {
          if (!input?.statements?.length) return

          const { statements, originalStatements } = updateImportedConditionals(
            step,
            'tagApplied',
            importStep.match as string,
            tagId,
          )

          return updateConditionalStep(id, {
            input: { statements },
            meta: { data: { originalStatements } },
          })
        }
      }

      return undefined
    })
  }

  const { t } = useLocalTranslation('workflowFeatures.importFlow.tag')

  return (
    <div className="flex h-full w-full flex-col space-y-8">
      <p className="font-semibold text-[18px] text-gray-900 tracking-tight">{t('title')}</p>

      <div className="flex h-full flex-col items-start gap-4">
        <h2 className="font-semibold text-[#565c61]">{t('label')}</h2>
        <SelectTag value={importStep.data} onValueChange={handleSelect} />

        <p className="font-medium text-gray-600 text-xs">
          {t('description')}
          <AppLink href={summaryData.path} className="font-semibold text-sky-500">
            {t('link')}
          </AppLink>
        </p>
      </div>
    </div>
  )
}
