import { FZKitPlugin } from '@fzkit/base'
import type { FastifyInstance } from 'fastify'
import { NotificationDao } from '../dao/notification-dao.js'
import { NotificationController } from './controller/notification-controller.js'

export interface NotificationPluginInstance extends FastifyInstance {}

export class NotificationPlugin extends FZKitPlugin<NotificationPluginInstance> {
  protected override plugin(scope: NotificationPluginInstance): Promise<void> {
    const notificationDao = new NotificationDao(scope.db)
    new NotificationController(scope, notificationDao)
    return Promise.resolve()
  }
}
