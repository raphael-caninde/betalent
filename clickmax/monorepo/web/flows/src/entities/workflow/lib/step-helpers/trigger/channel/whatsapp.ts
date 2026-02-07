import type { TriggerChannelWhatsapp } from '@clickmax/flows-sdk'
import { isEventTrigger } from '@/entities/workflow/lib/step-helpers/trigger/event-base'

export function getWhatsappBaseUrl() {
  return 'https://api.whatsapp.com/send?phone=55'
}

export function getWhatsappUrl(phoneNumber?: string, customMessage?: string) {
  return `${getWhatsappBaseUrl()}${phoneNumber}${customMessage ? `&text=${customMessage}` : ''}`
}

export function getTriggerWhatsappStepCustomMessage(step: OptionalStep<TriggerChannelWhatsapp>) {
  return step.meta?.data as string | undefined
}

export const isWhatsappChannelStep = isEventTrigger('hermes.whatsapp.chat.start.v1')
