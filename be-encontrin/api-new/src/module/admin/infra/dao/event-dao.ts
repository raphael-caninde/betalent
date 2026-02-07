import type { InternalPaginateSchema, KyselyDb } from '@shared/database/database-plugin.js'
import type { Event } from '@shared/database/types.js'
import type { Insertable, Updateable } from 'kysely'

export class EventDao {
  constructor(private readonly db: KyselyDb) {}

  create(input: Insertable<Event>) {
    return this.db.insertInto('events').values(input).returningAll().executeTakeFirstOrThrow()
  }

  listAll({ limit, offset, search }: InternalPaginateSchema & { search?: string }) {
    const query = this.db
      .selectFrom('events')
      .selectAll()
      .select(({ fn }) => [fn.countAll().over().$castTo<number>().as('total')])
      .orderBy('events.startDate', 'desc')
      .limit(limit)
      .$if(!!search, (qb) =>
        qb.where((eb) =>
          eb.or([
            eb('events.title', 'ilike', `%${search}%`),
            eb('events.city', 'ilike', `%${search}%`),
            eb('events.state', 'ilike', `%${search}%`),
          ]),
        ),
      )
      .offset(offset)
    if (search) {
      query.where('events.title', 'like', `%${search}%`)
      query.where('events.city', 'like', `%${search}%`)
      query.where('events.state', 'like', `%${search}%`)
    }
    return query.execute()
  }

  findById(id: string) {
    return this.db
      .selectFrom('events')
      .where('events.id', '=', id)
      .selectAll()
      .executeTakeFirstOrThrow()
  }

  update(id: string, input: Updateable<Event>) {
    return this.db
      .updateTable('events')
      .set(input)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  delete(id: string) {
    return this.db.deleteFrom('events').where('id', '=', id).execute()
  }
}
