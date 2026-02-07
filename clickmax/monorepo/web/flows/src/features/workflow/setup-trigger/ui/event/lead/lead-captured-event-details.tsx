import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import type { TriggerEventLeadStep } from '@/entities/workflow/lib/step-helpers/trigger'
import { useWorkflowStep } from '@/entities/workflow/model/local-workflow'
import type { DetailsStepDrawer } from '@/entities/workflow/model/workflow-contracts'
import { SelectFunnel } from '@/entities/workflow/ui/select-funnel'
import { SelectPage } from '@/entities/workflow/ui/select-page'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { SheetLabel } from '@/shared/ui/sheet'

export function LeadEventDetails({ step }: DetailsStepDrawer<TriggerEventLeadStep>) {
  const { t } = useLocalTranslation('workflowFeatures.setupTrigger.event.leadEvents')
  const { updateTriggerStep } = useWorkflowStep()

  const metadata = getStepMetadata(step)

  function handleUpdateFunnel(funnelId: string) {
    updateTriggerStep(step.id, {
      meta: { data: { funnelId } },
      triggerEventMatch: { pageId: '' },
    })
  }

  const funnelId = metadata?.funnelId

  function handleUpdatePage(pageId: string) {
    updateTriggerStep(step.id, { triggerEventMatch: { pageId } })
  }

  return (
    <div className="flex flex-col gap-8">
      <div>
        <SheetLabel>{t('funnelLabel')}</SheetLabel>
        <SelectFunnel value={funnelId} onValueChange={handleUpdateFunnel} />
      </div>
      {funnelId ? (
        <div>
          <SheetLabel>{t('pageLabel')}</SheetLabel>
          <SelectPage
            value={step?.triggerEventMatch?.pageId}
            funnelId={funnelId}
            onValueChange={handleUpdatePage}
          />
        </div>
      ) : null}
    </div>
  )
}
