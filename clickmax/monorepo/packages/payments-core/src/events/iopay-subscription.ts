import { listener } from '@clickmax/base-events'
import { IoPaySubscriptionV1 } from '@clickmax/payments-events'
import type { DispatcherContext } from './dispatcher.js'

export const IoPaySubscriptionV1Listener = listener(
  IoPaySubscriptionV1,
  async (ctx: DispatcherContext, data) => {
    ctx.logger?.debug(data, 'updateSubscriptionStatusByExternalId')
    await ctx.paymentsServices!.subscription.updateSubscriptionStatusByExternalId(
      data.id,
      data.status,
      ctx.logger,
    )
  },
)
