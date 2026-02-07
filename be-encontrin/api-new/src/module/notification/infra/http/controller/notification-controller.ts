import type { NotificationPluginInstance } from '@module/notification/infra/http/notification-plugin.js'
import { Type } from '@sinclair/typebox'
import type { NotificationDao } from '../../dao/notification-dao.js'

const ReadNotificationSchema = Type.Object({
  id: Type.String(),
})

export class NotificationController {
  constructor(scope: NotificationPluginInstance, dao: NotificationDao) {
    scope.get(
      '/notifications',
      { authentication: true, schema: { tags: ['notifications'] } },
      async (req, reply) => {
        const notifications = await dao.findAllUnreadByUser(req.session.user.id)
        return reply.send(notifications)
      },
    )
    scope.post(
      '/notifications/read/:id',
      {
        authentication: true,
        schema: {
          tags: ['notifications'],
          params: ReadNotificationSchema,
        },
      },
      async (req, reply) => {
        await dao.markAsRead(req.params.id)
        return reply.code(204).send()
      },
    )
    scope.get(
      '/notifications/count',
      {
        authentication: true,
        schema: {
          tags: ['notifications'],
        },
      },
      async (req, reply) => {
        const count = await dao.countUnreadByUser(req.session.user.id)
        return reply.send(count)
      },
    )
  }
}
