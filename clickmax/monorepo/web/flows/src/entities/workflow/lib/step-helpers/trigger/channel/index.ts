import type { TriggerStepChannel } from '@clickmax/flows-sdk'
import { isTelegramChannelStep } from '@/entities/workflow/lib/step-helpers/trigger/channel/telegram'
import { isWhatsappChannelStep } from '@/entities/workflow/lib/step-helpers/trigger/channel/whatsapp'

export * from './telegram'
export * from './whatsapp'

export const isChannelTriggerStep = (step: unknown): step is OptionalStep<TriggerStepChannel> =>
  isTelegramChannelStep(step) || isWhatsappChannelStep(step)
