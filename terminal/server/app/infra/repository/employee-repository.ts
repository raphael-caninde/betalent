import type { initDatabase } from '~/server/database/database'
import type { NewEmployee, UpdateEmployee } from '../../core/models/employee-model'
import { jsonObjectFrom } from 'kysely/helpers/postgres'

export class EmployeeRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async create(employee: NewEmployee) {
    return await this.db.insertInto('employees').values(employee).returningAll().executeTakeFirstOrThrow()
  }

  async getById(id: string) {
    return await this.db
      .selectFrom('employees')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .selectAll()
      .executeTakeFirst()
  }

  async getByEmail(email: string) {
    return await this.db.selectFrom('employees').where('email', '=', email).selectAll().executeTakeFirst()
  }

  async getByRegistration(registration: string) {
    return await this.db.selectFrom('employees').where('registration', '=', registration).selectAll().executeTakeFirst()
  }

  async getAll(params: {
    page?: number
    limit?: number
    name?: string
    registration?: string
    workspaceId: string
    email?: string
  }) {
    const { page = 1, limit, name, registration, workspaceId, email } = params

    let baseQuery = this.db
      .selectFrom('employees')
      .innerJoin('companies', 'companies.id', 'employees.companyId')
      .where('employees.workspaceId', '=', workspaceId)
      .where('employees.deletedAt', 'is', null)

    if (name) {
      baseQuery = baseQuery.where('employees.name', 'ilike', `%${name}%`)
    }

    if (registration) {
      baseQuery = baseQuery.where('employees.registration', 'ilike', `%${registration}%`)
    }

    if (email) {
      baseQuery = baseQuery.where('employees.email', 'ilike', `%${email}%`)
    }

    const [{ count }] = await baseQuery.select((eb) => eb.fn.countAll<number>().as('count')).execute()

    const total = Number(count)
    const totalPages = limit ? Math.ceil(total / limit) : 1

    let dataQuery = baseQuery
      .selectAll('employees')
      .select((eb) => [
        jsonObjectFrom(
          eb.selectFrom('companies').selectAll('companies').whereRef('employees.companyId', '=', 'companies.id'),
        ).as('company'),
      ])
      .orderBy('employees.updatedAt', 'desc')

    if (limit) {
      const offset = (page - 1) * limit
      dataQuery = dataQuery.limit(limit).offset(offset)
    }

    const employees = await dataQuery.execute()

    return {
      data: employees,
      page,
      limit: limit ?? total,
      total,
      totalPages,
    }
  }

  async delete(id: string) {
    await this.db.updateTable('employees').set({ deletedAt: new Date() }).where('id', '=', id).execute()
    await this.db.updateTable('users').set({ deletedAt: new Date() }).where('employeeId', '=', id).execute()
  }

  async update(id: string, data: UpdateEmployee) {
    return await this.db.transaction().execute(async (trx) => {
      const user = await trx
        .updateTable('employees')
        .set(data)
        .where('id', '=', id)
        .returningAll()
        .executeTakeFirstOrThrow()

      const userExists = await trx.selectFrom('users').where('employeeId', '=', id).select('id').executeTakeFirst()

      if (userExists) {
        await trx
          .updateTable('users')
          .set({
            name: data.name,
            email: data.email,
          })
          .where('employeeId', '=', id)
          .where('deletedAt', 'is', null)
          .execute()
      }

      return user
    })
  }

  async getValidDocument(employeeId: string) {
    const now = new Date()

    return await this.db
      .selectFrom('employeeDocuments')
      .where('employeeId', '=', employeeId)
      .where('deletedAt', 'is', null)
      .where('documentExpirationDate', '>=', now)
      .selectAll()
      .executeTakeFirst()
  }
}
