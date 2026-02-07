import type { KyselyDb } from '@shared/database/database-plugin.js'
import type { Admin } from '@shared/database/types.js'
import type { Insertable, Updateable } from 'kysely'

export class AdminDao {
  constructor(private readonly db: KyselyDb) {}

  create(input: Insertable<Admin>) {
    return this.db.insertInto('admins').values(input).returningAll().executeTakeFirstOrThrow()
  }

  findByEmail(email: string) {
    return this.db.selectFrom('admins').where('email', '=', email).selectAll().executeTakeFirst()
  }

  findById(id: string) {
    return this.db.selectFrom('admins').where('id', '=', id).executeTakeFirstOrThrow()
  }

  update(id: string, input: Updateable<Admin>) {
    return this.db
      .updateTable('admins')
      .set(input)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  delete(id: string) {
    return this.db.deleteFrom('admins').where('id', '=', id).execute()
  }
}
