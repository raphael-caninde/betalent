import type { KyselyDb } from '@shared/database/plugin.js'
import { ChatNotFound, MissingParameter } from '../exceptions.js'

export class AIDao {
  constructor(private readonly db: KyselyDb) {}

  async getChatsByUserId(userId: string, options: { offset: number; limit: number }) {
    if (!userId) {
      throw new MissingParameter('userId')
    }

    const data = await this.db
      .selectFrom('ai.chats')
      .where('ai.chats.userId', '=', userId)
      .where('ai.chats.deletedAt', 'is', null)
      .where('ai.chats.organizationId', 'is', null)
      .select(['ai.chats.id', 'ai.chats.name', 'ai.chats.createdAt', 'ai.chats.subtitle'])
      .select(({ fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'ai.chats.id',
        'ai.chats.name',
        'ai.chats.createdAt',
        'ai.chats.subtitle',
      ])
      .orderBy('ai.chats.createdAt', 'desc')
      .offset(options.offset)
      .limit(options.limit)
      .execute()

    return data
  }

  async getChatById(chatId: string) {
    return await this.db
      .selectFrom('ai.chats')
      .where('ai.chats.id', '=', chatId)
      .where('ai.chats.organizationId', 'is', null)
      .where('ai.chats.deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirstOrThrow(() => new ChatNotFound())
  }

  async getMessagesByChatId(chatId: string, userId: string) {
    if (!chatId) {
      throw new MissingParameter('chatId')
    }

    return await this.db
      .selectFrom('ai.messages')
      .innerJoin('ai.chats', 'ai.chats.id', 'ai.messages.chatId')
      .where('ai.messages.chatId', '=', chatId)
      .where('ai.chats.userId', '=', userId)
      .where('ai.chats.organizationId', 'is', null)
      .where('ai.messages.deletedAt', 'is', null)
      .select([
        'ai.messages.id',
        'ai.messages.chatId',
        'ai.messages.userId',
        'ai.messages.role',
        'ai.messages.content as message',
        'ai.messages.order',
        'ai.messages.createdAt',
      ])
      .orderBy('ai.messages.order', 'desc')
      .execute()
  }
}
