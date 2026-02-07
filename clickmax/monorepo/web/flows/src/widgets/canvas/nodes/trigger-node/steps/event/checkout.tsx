import { getStepMetadata } from '@/entities/workflow/lib/step-helpers/metadata-helpers'
import {
  isTransactionCheckoutEventStep,
  type TriggerEventCheckoutStep,
} from '@/entities/workflow/lib/step-helpers/trigger'
import { useGetWorkflowQuery } from '@/entities/workflow/model/hooks/use-get-workflow-query'
import { useStepOfferList } from '@/features/workflow/step-base/model/step-data/use-step-offer-list'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import type { TriggerEventProps } from '@/widgets/canvas/nodes/trigger-node/steps/event/events'

export function CheckoutEvent({ step }: TriggerEventProps<TriggerEventCheckoutStep>) {
  const { t } = useLocalTranslation('nodes.trigger.event.checkout.transactionType')
  const { data: flow } = useGetWorkflowQuery()
  const projectId = flow?.projectId

  const metadata = getStepMetadata(step)

  const { data: offers } = useStepOfferList(projectId, metadata?.productId)

  const offer = offers.find((o) => o.id === step.triggerEventMatch?.offerId)

  const hasTransactionType = isTransactionCheckoutEventStep(step)

  return (
    <>
      {hasTransactionType && step.triggerEventMatch?.type ? (
        <p className="max-w-[180px] text-wrap font-bold text-[10px] text-black-base">
          {t(step.triggerEventMatch.type)}
        </p>
      ) : null}
      <p className="max-w-[180px] text-wrap font-bold text-[10px] text-black-base">{offer?.name}</p>
    </>
  )
}
