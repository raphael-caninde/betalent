import type { initDatabase } from '~/server/database/database'
import type { NewCompany, UpdateCompany } from '../../core/models/company-model'

export class CompanyRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(company: NewCompany) {
    return await this.db.insertInto('companies').values(company).returningAll().executeTakeFirstOrThrow()
  }

  async getByCNPJ(cnpj: string | null) {
    return await this.db
      .selectFrom('companies')
      .where('cnpj', '=', cnpj)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('companies')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getAll(query: {
    page?: number
    limit?: number
    name?: string
    email?: string
    phone?: string
    cnpj?: string
    workspaceId: string
  }) {
    const { page = 1, limit, name, email, phone, cnpj, workspaceId } = query

    let baseQuery = this.db
      .selectFrom('companies')
      .where('workspaceId', '=', workspaceId)
      .where('deletedAt', 'is', null)

    if (name) {
      baseQuery = baseQuery.where('name', 'ilike', `%${name}%`)
    }
    if (email) {
      baseQuery = baseQuery.where('email', 'ilike', `%${email}%`)
    }
    if (phone) {
      baseQuery = baseQuery.where('phone', 'ilike', `%${phone}%`)
    }
    if (cnpj) {
      baseQuery = baseQuery.where('cnpj', 'ilike', `%${cnpj}%`)
    }

    const [{ count }] = await baseQuery.select(({ fn }) => fn.countAll<number>().as('count')).execute()

    let dataQuery = baseQuery.selectAll()

    if (limit) {
      const offset = (page - 1) * limit
      dataQuery = dataQuery.limit(limit).offset(offset)
    }

    const companies = await dataQuery.execute()

    const total = Number(count)
    const totalPages = limit ? Math.ceil(total / limit) : 1

    return {
      data: companies,
      page,
      limit: limit ?? total,
      total,
      totalPages,
    }
  }

  async update(id: string, data: UpdateCompany) {
    return await this.db
      .updateTable('companies')
      .set(data)
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .returningAll()
      .executeTakeFirstOrThrow()
  }

  async delete(id: string) {
    await this.db.updateTable('companies').set({ deletedAt: new Date() }).where('id', '=', id).execute()
  }
}
