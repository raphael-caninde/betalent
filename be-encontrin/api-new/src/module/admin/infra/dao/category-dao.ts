import type { InternalPaginateSchema, KyselyDb } from '@shared/database/database-plugin.js'
import type { Category } from '@shared/database/types.js'
import type { Insertable, Updateable } from 'kysely'

export class CategoryDao {
  constructor(private readonly db: KyselyDb) {}

  create(input: Insertable<Category>) {
    return this.db.insertInto('categories').values(input).returningAll().executeTakeFirstOrThrow()
  }

  list({ limit, offset }: InternalPaginateSchema) {
    return this.db
      .selectFrom('categories')
      .select(({ fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'id',
        'icon',
        'title',
      ])
      .orderBy('createdAt', 'desc')
      .limit(limit)
      .offset(offset)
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
