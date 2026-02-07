import { UserCreatedV1 } from '@clickmax/api-events'
import { listener } from '@clickmax/base-events'
import { Env } from '../util/environment.js'
import type { DispatcherContext } from './index.js'

export const UserCreatedV1Listener = listener(
  UserCreatedV1,
  async (ctx: DispatcherContext, data) => {
    await ctx.affiliatesServices.affiliation.updateStatus(data.id, 'pending_seller')
    await ctx.affiliatesServices.affiliationConfig.affiliateToOffers(
      data.id,
      data.email,
      Env.CLICKMAX_ASSOCIADOS_UX_HASH,
    )
  },
)
