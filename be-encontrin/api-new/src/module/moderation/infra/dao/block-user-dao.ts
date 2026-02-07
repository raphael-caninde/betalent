import type { KyselyDb } from '@shared/database/database-plugin.js'
import type { BlockedUser } from '@shared/database/types.js'
import type { Insertable } from 'kysely'

export class BlockUserDao {
  constructor(private readonly db: KyselyDb) {}

  async create(block: Insertable<BlockedUser>) {
    return this.db.insertInto('blockedUsers').values(block).returningAll().executeTakeFirst()
  }

  async findAllByBlockerId(blockerId: string) {
    return this.db
      .selectFrom('blockedUsers')
      .selectAll()
      .where('blockerId', '=', blockerId)
      .innerJoin('users', 'blockedUsers.blockedId', 'users.id')
      .select(['users.firstName', 'users.lastName', 'users.profilePicture', 'blockedUsers.id'])
      .where('users.deletedAt', 'is', null)
      .execute()
  }

  async remove(blockId: string) {
    return this.db.deleteFrom('blockedUsers').where('id', '=', blockId).execute()
  }
}
