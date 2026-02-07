import { listener } from '@clickmax/base-events'
import { UserCreateV1 } from '@clickmax/api-events'
import { createDispatcher } from './index.js'

export const UserCreateV1Listener = listener(
  UserCreateV1,
  async(ctx, data) => {
    const dispatcher = createDispatcher(ctx.eventsDb, ctx.createUser, ctx.logger)
    await dispatcher.registerService()
    await ctx.createUser(data, dispatcher)
  },
)
