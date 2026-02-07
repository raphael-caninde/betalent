import type { initDatabase } from '~/server/database/database'
import type { NewArea, UpdateArea } from '../../core/models/area-model'

export class AreaRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(areas: NewArea) {
    return await this.db.insertInto('areas').values(areas).returningAll().executeTakeFirstOrThrow()
  }

  async getByName(name: string, workspaceId: string) {
    return this.db
      .selectFrom('areas')
      .where('name', '=', name)
      .where('workspaceId', '=', workspaceId)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getAll(params: { workspaceId: string; page?: number; limit?: number; name?: string }) {
    const { workspaceId, page = 1, limit, name } = params

    let baseQuery = this.db.selectFrom('areas').where('workspaceId', '=', workspaceId).where('deletedAt', 'is', null)

    if (name) {
      baseQuery = baseQuery.where('name', 'ilike', `%${name}%`)
    }

    const [{ count }] = await baseQuery.select(({ fn }) => fn.countAll<number>().as('count')).execute()

    let dataQuery = baseQuery.selectAll()

    if (limit) {
      const offset = (page - 1) * limit
      dataQuery = dataQuery.limit(limit).offset(offset)
    }

    const areas = await dataQuery.execute()

    const total = Number(count)
    const totalPages = limit ? Math.ceil(total / limit) : 1

    return {
      data: areas,
      page,
      limit: limit ?? total,
      total,
      totalPages,
    }
  }

  async update(id: string, data: UpdateArea) {
    return this.db
      .updateTable('areas')
      .set(data)
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  async delete(id: string) {
    return this.db.updateTable('areas').set({ deletedAt: new Date() }).where('id', '=', id).execute()
  }

  async getById(id: string) {
    return this.db
      .selectFrom('areas')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }
}
