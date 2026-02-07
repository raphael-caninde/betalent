import type { TriggerStepBroadcast } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'

export const isScheduledBroadcastStep = isStepType<TriggerStepBroadcast>(
  (step) => step?.input?.type === 'scheduled',
)
