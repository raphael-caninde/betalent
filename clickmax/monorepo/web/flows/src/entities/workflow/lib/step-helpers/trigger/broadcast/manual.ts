import type { TriggerStepBroadcast } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'

export const isManualBroadcastStep = isStepType<TriggerStepBroadcast>(
  (step) => step?.input?.type === 'manual',
)
