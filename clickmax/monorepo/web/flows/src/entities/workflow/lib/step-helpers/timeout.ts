import type { TimeoutStep } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'

export interface TimeoutStepMetadata {
  time: number
  timeMode: 'minutes' | 'hours' | 'days'
  version?: number
}

export type TimeoutMode = 'minutes' | 'hours' | 'days'

export const isTimeoutStep = isStepType<TimeoutStep>((step) => step?.type === 'timeout')

export const TIMEOUT_VERSION = 1
