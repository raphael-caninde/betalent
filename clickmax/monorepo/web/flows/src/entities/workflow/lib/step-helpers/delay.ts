import type { DelayStep } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import type { TimeUnit } from '@/shared/lib/time-helpers'

export interface DelayStepMetadata {
  timeUnity?: TimeUnit
}

export const isDelayStep = isStepType<DelayStep>((step) => step?.type === 'delay')
