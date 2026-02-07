import { FZKitPlugin } from '@fzkit/base'
import { NotificationDao } from '@module/notification/infra/dao/notification-dao.js'
import type { FastifyInstance } from 'fastify'
import { ChatService } from '../../core/service/chat-service.js'
import { ChatDao } from '../dao/chat-dao.js'
import { ChatController } from './controller/chat-controller.js'

export interface ChatPluginInstance extends FastifyInstance {}

export class ChatPlugin extends FZKitPlugin<ChatPluginInstance> {
  protected override plugin(scope: ChatPluginInstance): Promise<void> {
    const chatDao = new ChatDao(scope.db)
    const notificationDao = new NotificationDao(scope.db)
    const chatService = new ChatService(chatDao, notificationDao)
    new ChatController(scope, chatService)
    return Promise.resolve()
  }
}
