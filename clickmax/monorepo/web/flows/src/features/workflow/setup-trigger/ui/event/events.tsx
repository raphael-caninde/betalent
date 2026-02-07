import type { TriggerStepEvent } from '@clickmax/flows-sdk'
import {
  isCheckoutEventTriggerStep,
  isLeadEventTriggerStep,
  isTagEventTriggerStep,
} from '@/entities/workflow/lib/step-helpers/trigger'
import { CheckoutEventDetails } from '@/features/workflow/setup-trigger/ui/event/checkout/checkout-event-details'
import { LeadEventDetails } from './lead/lead-captured-event-details'
import { TagEventDetails } from './tag/tag-event-details'

export function getContentDetails(step: OptionalStep<TriggerStepEvent>) {
  if (isTagEventTriggerStep(step)) return <TagEventDetails step={step} />

  if (isLeadEventTriggerStep(step)) return <LeadEventDetails step={step} />

  if (isCheckoutEventTriggerStep(step)) return <CheckoutEventDetails step={step} />

  return null
}
