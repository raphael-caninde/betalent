import type { TriggerStepBroadcast } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import { isManualBroadcastStep } from './manual'
import { isScheduledBroadcastStep } from './scheduled'

export * from './manual'
export * from './scheduled'

export const isBroadcastTriggerStep = isStepType<TriggerStepBroadcast>(
  (step) => !!step?.input?.listId || isManualBroadcastStep(step) || isScheduledBroadcastStep(step),
)
