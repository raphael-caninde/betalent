import type { SendTelegramMessageStep } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import { isSendMessageStep } from './message'

export const isTelegramMessageStep = isStepType<SendTelegramMessageStep>(
  (step) => isSendMessageStep(step) && step?.input?.type === 'telegram',
)
