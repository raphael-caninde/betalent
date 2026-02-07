import { UserMobileNotifyV1 } from '@clickmax/api-events'
import { listener } from '@clickmax/base-events'
import type { FastifyInstance } from 'fastify'

export const UserMobileNotifyV1Listener = listener(
  UserMobileNotifyV1,
  async (context: FastifyInstance, data) => {
    await context.services.mobileService.notifyUser(data.id, data.notifications, context.log)
  },
)
