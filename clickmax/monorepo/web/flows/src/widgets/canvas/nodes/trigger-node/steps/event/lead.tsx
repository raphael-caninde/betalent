import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import type { TriggerEventLeadStep } from '@/entities/workflow/lib/step-helpers/trigger'
import { useGetDrawerFunnels } from '@/entities/workflow/model/hooks/use-drawer-query'
import { useStepPageFunnelList } from '@/features/workflow/step-base/model/step-data/use-step-page-funnel-list'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import type { TriggerEventProps } from '@/widgets/canvas/nodes/trigger-node/steps/event/events'

export function LeadEvent({ step }: TriggerEventProps<TriggerEventLeadStep>) {
  const { t } = useLocalTranslation('nodes.trigger.event.crm.lead')
  const funnelId = getStepMetadata(step)?.funnelId
  const pageId = step.triggerEventMatch?.pageId

  const { data: funnels } = useGetDrawerFunnels()
  const { data: pages } = useStepPageFunnelList(funnelId ?? '')

  const funnel = funnels?.find((f) => f.id === funnelId)
  const page = pages?.find((p) => p.id === pageId)

  return (
    <div className="grid">
      {!!funnel && (
        <p className="max-w-[180px] text-wrap font-bold text-[10px] text-black-base">
          <span className="font-semibold text-gray-500">{t('funnel')}:</span>
          {'  '}
          {funnel?.name}
        </p>
      )}
      {!!page && (
        <p className="max-w-[180px] text-wrap font-bold text-[10px] text-black-base">
          <span className="font-semibold text-gray-500">{t('page')}:</span>
          {'  '}
          {page?.name}
        </p>
      )}
    </div>
  )
}
