import type { initDatabase } from '~/server/database/database'
import type { NewEquipment, UpdateEquipment } from '../../core/models/equipment-model'

export class EquipmentRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(params: { equipment: NewEquipment }) {
    const { equipment } = params

    return this.db.transaction().execute(async (trx) => {
      const newEquipment = await trx.insertInto('equipments').values(equipment).returningAll().executeTakeFirstOrThrow()

      return newEquipment
    })
  }

  async getByCodeAndWorkspaceId(code: string | null, workspaceId: string) {
    return await this.db
      .selectFrom('equipments')
      .where('code', '=', code)
      .where('workspaceId', '=', workspaceId)
      .selectAll()
      .executeTakeFirst()
  }

  async existsOtherEquipmentWithCodeInWorkspace(code: string, slug: string, excludeId: string) {
    const workspace = await this.db.selectFrom('workspaces').where('slug', '=', slug).select('id').executeTakeFirst()

    if (!workspace) {
      throw new Error('Workspace não encontrado')
    }

    const workspaceId = workspace.id
    return !!(await this.db
      .selectFrom('equipments')
      .where('code', '=', code)
      .where('workspaceId', '=', workspaceId)
      .where('id', '!=', excludeId)
      .where('deletedAt', 'is', null)
      .select('id')
      .executeTakeFirst())
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('equipments')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getAll(params: { workspaceId: string; name?: string; limit?: number; page?: number; code?: string }) {
  const { workspaceId, name, limit, page = 1, code } = params

  let baseQuery = this.db
    .selectFrom('equipments')
    .where('workspaceId', '=', workspaceId)
    .where('deletedAt', 'is', null)

  if (name) {
    baseQuery = baseQuery.where('name', 'ilike', `%${name}%`)
  }

  if (code) {
    baseQuery = baseQuery.where('code', 'ilike', `%${code}%`)
  }

  const [{ count }] = await baseQuery
    .select(({ fn }) => fn.countAll<number>().as('count'))
    .execute()

  
  let dataQuery = baseQuery.selectAll()

  if (limit) {
    const offset = (page - 1) * limit
    dataQuery = dataQuery.limit(limit).offset(offset)
  }

  const equipments = await dataQuery.execute()

  const total = Number(count)
  const totalPages = limit ? Math.ceil(total / limit) : 1

  return {
    data: equipments,
    page,
    limit: limit ?? total,
    total,
    totalPages,
  }
}


  async delete(id: string) {
    await this.db.updateTable('equipments').set({ deletedAt: new Date() }).where('id', '=', id).execute()
  }

  async update(id: string, data: UpdateEquipment) {
    const equipament = await this.db
      .updateTable('equipments')
      .set(data)
      .where('id', '=', id)
      .returningAll()
      .executeTakeFirstOrThrow()

    return equipament
  }
}
