import type { TriggerStepEvent } from '@clickmax/flows-sdk'
import { isTagEventTriggerStep } from '@/entities/workflow/lib/step-helpers/trigger'
import {
  isCheckoutEventTriggerStep,
  isLeadEventTriggerStep,
} from '@/entities/workflow/lib/step-helpers/trigger/event'
import type { PossibleEvents } from '@/features/workflow/setup-trigger/model/events'
import { useLocalTranslation } from '@/shared/lib/i18n/dictionary'
import { Thunder } from '@/shared/ui/icons'
import { CheckoutEvent } from '@/widgets/canvas/nodes/trigger-node/steps/event/checkout'
import { LeadEvent } from '@/widgets/canvas/nodes/trigger-node/steps/event/lead'
import { TagEvent } from './tag'

interface EventsProps {
  step: OptionalStep<TriggerStepEvent>
}

export interface TriggerEventProps<S extends TriggerStepEvent> {
  step: OptionalStep<S>
}

function renderEvents<S extends TriggerStepEvent>(step: OptionalStep<S>): JSX.Element | null {
  if (!step.triggerEvent) return null

  if (isTagEventTriggerStep(step)) return <TagEvent step={step} />
  if (isLeadEventTriggerStep(step)) return <LeadEvent step={step} />
  if (isCheckoutEventTriggerStep(step)) return <CheckoutEvent step={step} />
  return null
}

export function Events({ step }: EventsProps): JSX.Element | null {
  const { t } = useLocalTranslation('nodes.trigger.event')
  const { triggerEvent } = step

  return (
    <div className="flex min-h-8 flex-col gap-1 rounded-lg border border-gray-200 px-2 py-1">
      <div className="flex items-center gap-2">
        <Thunder />
        <div className="flex flex-col gap-0.5">
          <h1 className="max-w-[215px] overflow-hidden truncate text-ellipsis whitespace-nowrap pb-1 font-bold text-[10px] text-gray-700">
            {t((triggerEvent as PossibleEvents) ?? 'empty')}
          </h1>
          {renderEvents(step)}
        </div>
      </div>
    </div>
  )
}
