import { SelectFunnel } from '@/entities/workflow/ui/select-funnel'
import { SelectPage } from '@/entities/workflow/ui/select-page'
import type { ImportStepProps } from '@/features/workflow/import-flow/model/import-steps-helpers'
import { useImportFlowStepData } from '@/features/workflow/import-flow/model/use-import-flow-step-data'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { AppLink } from '@/shared/ui/app-link'

export function SelectPageFunnelStep(props: ImportStepProps<'pageFunnel'>) {
  const {
    importStep,
    setData,
    importSteps,
    updateWorkflow,
    workflowActions: { updateTriggerStep },
  } = useImportFlowStepData(props)

  function handleSelectFunnel(funnelId: string) {
    setData({ funnelId, pageId: '' })
  }

  function handleSelectPage(pageId: string) {
    const funnelId = importStep.data.funnelId
    setData({ funnelId, pageId })
    updateWorkflow((step) =>
      updateTriggerStep(step.id, {
        triggerEventMatch: { pageId },
        meta: { data: { funnelId } },
      }),
    )
  }

  const projectStep = importSteps.find((s) => s.type === 'project')

  const { t } = useLocalTranslation('workflowFeatures.importFlow.pageFunnel')

  if (!projectStep) throw Error('Project step not found')

  const { projectId, projectSlug } = projectStep.data
  const { funnelId, pageId } = importStep.data

  return (
    <div className="flex h-full w-full flex-col space-y-8">
      <p className="font-semibold text-[18px] text-gray-900 tracking-tight">{t('funnelTitle')}</p>

      <div className="flex h-full w-full flex-col items-start gap-4">
        <h2 className="font-semibold text-[#565c61]">{t('funnelLabel')}</h2>
        <SelectFunnel projectId={projectId} value={funnelId} onValueChange={handleSelectFunnel} />

        <p className="font-medium text-gray-600 text-xs">
          {t('funnelDescription')}
          <AppLink href={`/projects/${projectSlug}/funnels`} className="font-semibold text-sky-500">
            {t('funnelLink')}
          </AppLink>
        </p>
      </div>

      {funnelId ? (
        <>
          <p className="font-semibold text-[18px] text-gray-900 tracking-tight">{t('pageTitle')}</p>

          <div className="flex h-full flex-col items-start gap-4">
            <h2 className="font-semibold text-[#565c61]">{t('pageLabel')}</h2>

            <SelectPage funnelId={funnelId} value={pageId} onValueChange={handleSelectPage} />

            <p className="font-medium text-gray-600 text-xs">
              {t('pageDescription')}
              <AppLink
                href={`/projects/${projectSlug}/pages/templates`}
                className="font-semibold text-sky-500"
              >
                {t('pageLink')}
              </AppLink>
            </p>
          </div>
        </>
      ) : null}
    </div>
  )
}
