import { SelectContact } from '@/entities/lead/ui/select-contact'
import { updateImportedConditionals } from '@/entities/workflow/lib/step-helpers/conditional'
import type { ImportStepProps } from '@/features/workflow/import-flow/model/import-steps-helpers'
import { useImportFlowStepData } from '@/features/workflow/import-flow/model/use-import-flow-step-data'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { AppLink } from '@/shared/ui/app-link'

export function SelectListStep({ index, type }: ImportStepProps<'list'>) {
  const {
    summaryData,
    importStep,
    setData,
    updateWorkflow,
    workflowActions: { updateTriggerStep, updateConditionalStep },
  } = useImportFlowStepData({ index, type })

  function handleSelect(listId: string) {
    setData(listId)
    updateWorkflow((step) => {
      switch (step.type) {
        case 'trigger':
          return updateTriggerStep(step.id, { input: { listId } })
        case 'conditional': {
          if (!step.input?.statements?.length) return

          const { statements, originalStatements } = updateImportedConditionals(
            step,
            'belongsToList',
            importStep.match as string,
            listId,
          )

          return updateConditionalStep(step.id, {
            input: { statements },
            meta: { data: { originalStatements } },
          })
        }
      }

      return undefined
    })
  }

  const { t } = useLocalTranslation('workflowFeatures.importFlow.list')

  return (
    <div className="flex h-full w-full flex-col space-y-8">
      <p className="font-semibold text-[18px] text-gray-900 tracking-tight">{t('title')}</p>

      <div className="flex h-full flex-col items-start gap-4">
        <h2 className="font-semibold text-[#565c61]">{t('label')}</h2>

        <SelectContact value={importStep.data} onValueChange={handleSelect} />

        <p className="mt-4 font-medium text-gray-600 text-xs">
          {t('description')}
          <AppLink href={summaryData.path} className="font-semibold text-sky-500">
            {t('link')}
          </AppLink>
        </p>
      </div>
    </div>
  )
}
