import { listener } from '@clickmax/base-events'
import { IoPaySellerV1 } from '@clickmax/payments-events'
import type { DispatcherContext } from './dispatcher.js'

export const IoPaySellerV1Listener = listener(
  IoPaySellerV1,
  async (ctx: DispatcherContext, data) => {
    await ctx.paymentsServices!.seller.updateSellerStatusByExternalId(
      data.id,
      data.status === 'enabled',
    )
  },
)
