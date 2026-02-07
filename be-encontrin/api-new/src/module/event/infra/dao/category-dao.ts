import type { KyselyDb } from '@shared/database/database-plugin.js'
import type { Category } from '@shared/database/types.js'
import type { Insertable, Updateable } from 'kysely'

export class CategoryDao {
  constructor(private readonly db: KyselyDb) {}

  create(input: Insertable<Category>) {
    return this.db.insertInto('categories').values(input).returningAll().executeTakeFirstOrThrow()
  }

  list() {
    return this.db
      .selectFrom('categories')
      .select(['id', 'icon', 'title'])
      .orderBy('createdAt', 'desc')
      .execute()
  }

  findById(id: string) {
    return this.db
      .selectFrom('categories')
      .where('id', '=', id)
      .selectAll()
      .executeTakeFirstOrThrow()
  }

  update(id: string, input: Updateable<Category>) {
    return this.db
      .updateTable('categories')
      .set(input)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  delete(id: string) {
    return this.db.deleteFrom('categories').where('id', '=', id).execute()
  }
}
