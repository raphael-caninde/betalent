import type { KyselyDb } from '@shared/database/database-plugin.js'
import type { ExternalAuth } from '@shared/database/types.js'
import type { Insertable } from 'kysely'

export class ExternalAuthDao {
  constructor(private readonly db: KyselyDb) {}

  async findByEmail(email: string) {
    return this.db
      .selectFrom('externalAuths')
      .selectAll()
      .where('email', '=', email)
      .executeTakeFirst()
  }

  async create(input: Insertable<ExternalAuth>) {
    return this.db.insertInto('externalAuths').values(input).execute()
  }

  async createOrUpdate(input: Insertable<ExternalAuth>) {
    return this.db
      .insertInto('externalAuths')
      .values(input)
      .onConflict((oc) => oc.column('email').doUpdateSet(input))
      .execute()
  }

  async link(providerId: string, userId: string) {
    return this.db
      .updateTable('externalAuths')
      .set({ userId })
      .where('id', '=', providerId)
      .execute()
  }
}
