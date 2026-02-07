import { isEventTrigger } from '@/entities/workflow/lib/step-helpers/trigger/event-base'

export const isTelegramChannelStep = isEventTrigger('hermes.telegram.chat.start.v1')
