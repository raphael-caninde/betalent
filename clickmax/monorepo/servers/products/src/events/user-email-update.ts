import { UserEmailUpdatedV1 } from '@clickmax/api-events'
import { listener } from '@clickmax/base-events'
import type { DispatcherContext } from './index.js'

export const UserEmailUpdatedV1Listener = listener(
  UserEmailUpdatedV1,
  async (ctx: DispatcherContext, data) => {
    const { id, email } = data
    await ctx.productsServices.coproduction.updateCoproductionEmailByUserId(id, email)
  },
)
