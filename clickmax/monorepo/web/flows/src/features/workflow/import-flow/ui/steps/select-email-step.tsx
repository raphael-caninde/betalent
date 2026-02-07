import type { SafeEmailSenderSignaturesSchema } from '@clickmax/hermes-sdk'
import { SelectEmailStream } from '@/entities/email/ui/select-email-stream'
import type { ImportStepProps } from '@/features/workflow/import-flow/model/import-steps-helpers'
import { useImportFlowStepData } from '@/features/workflow/import-flow/model/use-import-flow-step-data'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { AppLink } from '@/shared/ui/app-link'

export function SelectEmailStep(props: ImportStepProps<'email'>) {
  const {
    summaryData,
    importStep,
    setData,
    updateWorkflow,
    workflowActions: { updateEmailStep },
  } = useImportFlowStepData(props)

  function handleSelectEmail(sender: SafeEmailSenderSignaturesSchema) {
    setData(sender.id)
    updateWorkflow(({ id }) =>
      updateEmailStep(id, { input: { emailSenderSignatureId: sender.id } }),
    )
  }

  const { t } = useLocalTranslation('workflowFeatures.importFlow.email')

  return (
    <div className="flex h-full w-full flex-col space-y-8">
      <p className="font-semibold text-[18px] text-gray-900 tracking-tight">{t('title')}</p>

      <div className="flex h-full flex-col items-start gap-4">
        <h2 className="font-semibold text-[#565c61]">{t('label')}</h2>
        <SelectEmailStream value={importStep.data} onValueChange={handleSelectEmail} />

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
