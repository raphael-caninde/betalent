import type { NotificationDao } from '@module/notification/infra/dao/notification-dao.js'
import type { Chat } from '@shared/database/types.js'
import { storage } from '@shared/infra/storage.js'
import type { Insertable } from 'kysely'
import type { ChatDao } from '../../infra/dao/chat-dao.js'

export class ChatService {
  constructor(
    private readonly chatDao: ChatDao,
    private readonly notificationDao: NotificationDao,
  ) {}

  async createChat(input: Insertable<Chat> & { userIds: Array<string> }) {
    const chat = await this.chatDao.getChatByUserIds(input.userIds)
    if (chat) {
      return chat
    }

    return this.chatDao.create(input)
  }

  async getChatById(chatId: string, userId: string) {
    const chat = await this.chatDao.getById(chatId, userId)
    return {
      ...chat,
      name: chat.isGroup ? chat.name! : `${chat.firstName} ${chat.lastName}`,
      image: storage.user.getSignedUrl(chat.profilePicture),
      messages: chat.messages.map((message) => {
        if (message.content.type === 'image') {
          return {
            ...message,
            content: {
              ...message.content,
              value: storage.chat.getSignedUrl(message.content.value!),
            },
          }
        }
        return message
      }),
    }
  }

  async listChatsForUser(userId: string) {
    const chats = await this.chatDao.listChatsForUser(userId)
    return chats.map((chat) => ({
      id: chat.id,
      name: chat.isGroup ? chat.name! : `${chat.firstName} ${chat.lastName}`,
      image: storage.user.getSignedUrl(chat.profilePicture),
      userId: chat.userId,
    }))
  }

  async markMessagesAsRead(chatId: string, userId: string) {
    await this.chatDao.softDeleteMessages(chatId, userId)
    await this.notificationDao.readChatMessages(chatId, userId)
  }
}
