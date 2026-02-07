import { UserEmailUpdatedV1 } from '@clickmax/api-events'
import { listener } from '@clickmax/base-events'
import type { DispatcherContext } from './dispatcher.js'

export const UserEmailUpdatedV1Listener = listener(
  UserEmailUpdatedV1,
  async (ctx: DispatcherContext, data) => {
    const { id, email } = data

    try {
      await ctx.paymentsServices!.seller.updateSellerEmailByUserId(id, email)
    } catch (error: unknown) {
      ctx.logger.error(error, `Failed to update seller email for user ${id}`)
    }

    try {
      await ctx.paymentsServices!.buyer.updateBuyerEmailByUserId(id, email)
    } catch (error: unknown) {
      ctx.logger.error(error, `Failed to update buyer email for user ${id}`)
    }
  },
)
