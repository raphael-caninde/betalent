import { listener } from '@clickmax/base-events'
import { HermesSendTemplateEmailV1 } from '@clickmax/hermes-events'
import type { HermesEventDispatcherContext } from '../dispatcher.js'

export const HermesSendTemplateEmailV1Listener = listener(
  HermesSendTemplateEmailV1,
  async (ctx: HermesEventDispatcherContext, data) => {
    await ctx.emailService.sendTemplateEmail(data)
  },
)
