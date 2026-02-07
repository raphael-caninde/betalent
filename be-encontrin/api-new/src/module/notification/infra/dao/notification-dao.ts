import type { KyselyDb } from '@shared/database/database-plugin.js'
import type { Notification } from '@shared/database/types.js'
import { type Insertable, sql } from 'kysely'

export class NotificationDao {
  constructor(private readonly db: KyselyDb) {}

  async create(notification: Insertable<Notification>) {
    return this.db
      .insertInto('notifications')
      .values(notification)
      .returningAll()
      .executeTakeFirst()
  }

  async findById(notificationId: string) {
    return this.db
      .selectFrom('notifications')
      .selectAll()
      .where('id', '=', notificationId)
      .executeTakeFirst()
  }

  async findAllUnreadByUser(userId: string) {
    return this.db
      .selectFrom('notifications')
      .selectAll()
      .where('userId', '=', userId)
      .where('read', '=', false)
      .execute()
  }

  async markAsRead(notificationId: string) {
    return this.db
      .updateTable('notifications')
      .set({ read: true })
      .where('id', '=', notificationId)
      .executeTakeFirst()
  }

  async countUnreadByUser(userId: string) {
    return this.db
      .selectFrom('notifications')
      .select(this.db.fn.countAll().as('count'))
      .where('userId', '=', userId)
      .where('read', '=', false)
      .executeTakeFirst()
  }

  async readChatMessages(chatId: string, userId: string) {
    return this.db
      .updateTable('notifications')
      .set({ read: true })
      .where('type', '=', 'CHAT_MESSAGE')
      .where(sql`extra ->> 'chatId'`, '=', chatId)
      .where('userId', '=', userId)
      .execute()
  }
}
