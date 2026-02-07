import { listener } from '@clickmax/base-events'
import { SellerCreatedV1 } from '@clickmax/payments-events'
import type { DispatcherContext } from './index.js'

export const SellerCreatedV1Listener = listener(
  SellerCreatedV1,
  async (ctx: DispatcherContext, data) => {
    await ctx.affiliatesServices.affiliation.updateStatus(data.id, 'active')
  },
)
