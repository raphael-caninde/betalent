import type { KyselyDb } from '@shared/database/database-plugin.js'
import type { User } from '@shared/database/types.js'
import { type Insertable, type Updateable, sql } from 'kysely'

export class UserDao {
  constructor(private readonly db: KyselyDb) {}

  create(input: Insertable<User>) {
    return this.db.insertInto('users').values(input).returningAll().executeTakeFirstOrThrow()
  }

  findByEmail(email: string) {
    return this.db
      .selectFrom('users')
      .where('email', '=', email)
      .where('users.deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  findByCode(code: string) {
    return this.db
      .selectFrom('users')
      .where('passwordResetCode', '=', code)
      .where('users.deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  findById(id: string) {
    return this.db
      .selectFrom('users')
      .where('id', '=', id)
      .where('users.deletedAt', 'is', null)
      .executeTakeFirstOrThrow()
  }

  update(id: string, input: Updateable<User>) {
    return this.db
      .updateTable('users')
      .set(input)
      .where('id', '=', id)
      .where('users.deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  delete(id: string) {
    return this.db
      .updateTable('users')
      .set((eb) => ({
        deletedAt: new Date(),
        email: eb.fn('concat', [eb.ref('id'), sql`'_'`, eb.ref('email')]),
        username: eb.fn('concat', [eb.ref('id'), sql`'_'`, eb.ref('username')]),
      }))
      .where('id', '=', id)
      .execute()
  }
}
