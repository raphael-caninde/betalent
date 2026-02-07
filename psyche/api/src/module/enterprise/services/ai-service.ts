import { catchError } from '@shared/lib/catch-errors.js'
import type { AIDao } from '../dao/ai-dao.js'
import { ChatNotFound } from '../exceptions.js'

export class AIService {
  constructor(private readonly dao: AIDao) {}

  async getChatsByUserId(userId: string, options: { offset: number; limit: number }) {
    const chats = this.dao.getChatsByUserId(userId, options)
    return chats
  }

  async getMessagesByChatId(chatId: string, userId: string) {
    const messages = await this.dao.getMessagesByChatId(chatId, userId)
    return messages
  }

  async getChatById(chatId: string) {
    const [error, chatInfo] = await catchError(this.dao.getChatById(chatId), [ChatNotFound])
    if (error) {
      throw new ChatNotFound()
    }
    return chatInfo
  }
}
