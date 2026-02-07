import type { KyselyDb } from '@shared/database/database-plugin.js'
import type { Chat } from '@shared/database/types.js'
import type { Insertable } from 'kysely'
import { jsonArrayFrom } from 'kysely/helpers/postgres'

export class ChatDao {
  constructor(private readonly db: KyselyDb) {}

  async create({ userIds, ...input }: Insertable<Chat> & { userIds: Array<string> }) {
    const chat = await this.db
      .insertInto('chats')
      .values(input)
      .returningAll()
      .executeTakeFirstOrThrow()
    await this.db
      .insertInto('chatUsers')
      .values(
        userIds.map((id) => ({
          chatId: chat.id,
          userId: id,
        })),
      )
      .execute()
    return chat
  }

  async getChatByUserIds(userIds: Array<string>) {
    return this.db
      .selectFrom('chats')
      .innerJoin('chatUsers', 'chatUsers.chatId', 'chats.id')
      .where('chatUsers.userId', 'in', userIds)
      .groupBy('chats.id')
      .having((eb) => eb.fn.count('chatUsers.userId'), '=', userIds.length)
      .select(['chats.id'])
      .executeTakeFirst()
  }

  async getById(id: string, userId: string) {
    return this.db
      .selectFrom('chats')
      .innerJoin('chatUsers', 'chatUsers.chatId', 'chats.id')
      .innerJoin('users', 'users.id', 'chatUsers.userId')
      .select((eb) => [
        'chats.id as chatId',
        'chats.name',
        'chats.isGroup',
        'users.firstName',
        'users.lastName',
        'users.profilePicture',
        'users.id as userId',
        jsonArrayFrom(
          eb
            .selectFrom('chatMessages')
            .whereRef('chatMessages.chatId', '=', 'chats.id')
            .where('chatMessages.deletedAt', 'is', null)
            .innerJoin('users', 'users.id', 'chatMessages.senderId')
            .select((eb) => [
              'chatMessages.id as messageId',
              eb.ref('chatMessages.content').$castTo<Record<string, string>>().as('content'),
              'chatMessages.createdAt as messageCreatedAt',
              'users.id as senderId',
              'users.firstName as senderFirstName',
              'users.lastName as senderLastName',
              'users.profilePicture as senderProfilePicture',
            ])
            .where('users.id', '!=', userId)
            .where('users.deletedAt', 'is', null),
        ).as('messages'),
      ])
      .where('chatUsers.userId', '!=', userId)
      .where('chats.id', '=', id)
      .where('users.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()
  }

  async listChatsForUser(userId: string) {
    const blockedUserIds = await this.db
      .selectFrom('blockedUsers')
      .select('blockedId')
      .where('blockerId', '=', userId)
      .execute()
      .then((blocks) => blocks.map((b) => b.blockedId))
    const blockerUserIds = await this.db
      .selectFrom('blockedUsers')
      .select('blockerId')
      .where('blockedId', '=', userId)
      .execute()
      .then((blocks) => blocks.map((b) => b.blockerId))
    const query = this.db
      .selectFrom('chats')
      .innerJoin('chatUsers as chatUsers1', 'chatUsers1.chatId', 'chats.id')
      .innerJoin('chatUsers as chatUsers2', 'chatUsers2.chatId', 'chats.id')
      .innerJoin('users', 'users.id', 'chatUsers2.userId')
      .select([
        'chats.id',
        'chats.name',
        'chats.isGroup',
        'users.firstName',
        'users.lastName',
        'users.profilePicture',
        'chatUsers2.userId',
      ])
      .where('chatUsers1.userId', '=', userId)
      .where('chatUsers2.userId', '!=', userId)
      .where('users.deletedAt', 'is', null)
    const result = await query.execute()
    return result.filter((chat) => {
      return !blockedUserIds.includes(chat.userId) && !blockerUserIds.includes(chat.userId)
    })
  }

  async softDeleteMessages(chatId: string, userId: string) {
    return this.db
      .updateTable('chatMessages')
      .set({ deletedAt: new Date() })
      .where('chatId', '=', chatId)
      .where('senderId', '!=', userId)
      .execute()
  }
}
