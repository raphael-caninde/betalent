import type { SendWhatsAppMessageStep } from '@clickmax/flows-sdk'
import { isStepType } from '@/entities/workflow/lib/step-helpers/base'
import { isSendMessageStep } from './message'

export const isWhatsappMessageStep = isStepType<SendWhatsAppMessageStep>(
  (step) => isSendMessageStep(step) && step?.input?.type === 'whatsapp',
)
