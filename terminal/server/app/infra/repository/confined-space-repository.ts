import type { initDatabase } from '~/server/database/database'
import type { NewConfinedSpace, UpdateConfinedSpace } from '../../core/models/confined-space-model'

export class ConfinedSpaceRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(confinedSpace: NewConfinedSpace) {
    return await this.db.insertInto('confinedSpaces').values(confinedSpace).returningAll().executeTakeFirstOrThrow()
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('confinedSpaces')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getAll(params: { page?: number; limit?: number; name?: string; workspaceId: string; tag?: string }) {
    const { page = 1, limit, name, workspaceId, tag } = params

    let baseQuery = this.db
      .selectFrom('confinedSpaces')
      .where('workspaceId', '=', workspaceId)
      .where('deletedAt', 'is', null)

    if (name) {
      baseQuery = baseQuery.where('name', 'ilike', `%${name}%`)
    }

    if (tag) {
      baseQuery = baseQuery.where('tag', 'ilike', `%${tag}%`)
    }

    const [{ count }] = await baseQuery.select((eb) => eb.fn.countAll<number>().as('count')).execute()

    let dataQuery = baseQuery.selectAll().orderBy('updatedAt', 'desc')

    if (limit) {
      const offset = (page - 1) * limit
      dataQuery = dataQuery.limit(limit).offset(offset)
    }

    const confinedSpaces = await dataQuery.execute()

    const total = Number(count)
    const totalPages = limit ? Math.ceil(total / limit) : 1

    return {
      data: confinedSpaces,
      page,
      limit: limit ?? total,
      total,
      totalPages,
    }
  }

  async update(id: string, data: UpdateConfinedSpace) {
    return await this.db
      .updateTable('confinedSpaces')
      .set(data)
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  async delete(id: string) {
    await this.db.updateTable('confinedSpaces').set({ deletedAt: new Date() }).where('id', '=', id).execute()
  }
}
