import type { initDatabase } from '~/server/database/database'
import type { UserUpdate } from '../../core/models/user-model'
import { jsonObjectFrom } from 'kysely/helpers/postgres'

export class UserRepository {
  constructor(private readonly db: ReturnType<typeof initDatabase>) {}

  async updateUser(user: UserUpdate, workspaceId?: string) {
    const updatedUser = await this.db.transaction().execute(async (trx) => {
      if (!user.id) {
        throw new Error('User id is required for update')
      }
      const userResult = await trx
        .updateTable('users')
        .set(user)
        .where('id', '=', user.id)
        .returningAll()
        .executeTakeFirstOrThrow()

      if (workspaceId) {
        await trx
          .insertInto('workspaceMembers')
          .values({ userId: user.id, workspaceId })
          .onConflict((oc) => oc.columns(['userId', 'workspaceId']).doNothing())
          .execute()
      }
      // Atualiza o employee relacionado ao usuário, se existir
      if (user.employeeId) {
        await trx
          .updateTable('employees')
          .set({
            name: user.name,
            email: user.email,
          })
          .where('id', '=', user.employeeId)
          .execute()
      }

      return userResult
    })

    return updatedUser
  }

  async getById(id: string) {
    const user = await this.db.selectFrom('users').selectAll().where('id', '=', id).executeTakeFirstOrThrow()

    const role = await this.db.selectFrom('roles').selectAll().where('id', '=', user.roleId).executeTakeFirstOrThrow()

    return { user, role }
  }

  async getAll(params: { page?: number; limit?: number; name?: string; email?: string; workspaceId?: string }) {
    const { page = 1, limit, name, email, workspaceId } = params

    let filterQuery = this.db.selectFrom('users').innerJoin('roles', 'users.roleId', 'roles.id')

    if (name) {
      filterQuery = filterQuery.where('users.name', 'ilike', `%${name}%`)
    }

    if (email) {
      filterQuery = filterQuery.where('users.email', 'ilike', `%${email}%`)
    }

    if (workspaceId) {
      filterQuery = filterQuery
        .innerJoin('workspaceMembers', 'workspaceMembers.userId', 'users.id')
        .where('workspaceMembers.workspaceId', '=', workspaceId)
    }

    const [{ count }] = await filterQuery.select((eb) => eb.fn.countAll<number>().as('count')).execute()

    let dataQuery = filterQuery
      .selectAll('users')
      .select((eb) => [
        jsonObjectFrom(eb.selectFrom('roles').selectAll('roles').whereRef('users.roleId', '=', 'roles.id')).as('roles'),
      ])
      .orderBy('users.updatedAt', 'desc')

    if (limit) {
      const offset = (page - 1) * limit
      dataQuery = dataQuery.limit(limit).offset(offset)
    }

    const users = await dataQuery.execute()

    const total = Number(count)
    const totalPages = limit ? Math.ceil(total / limit) : 1

    return {
      data: users,
      page,
      limit: limit ?? total,
      total,
      totalPages,
    }
  }

  async delete(id: string): Promise<void> {
    await this.db.deleteFrom('users').where('id', '=', id).executeTakeFirstOrThrow()
  }

  async getWorkspaceMembers({ userId }: { userId: string }) {
    return await this.db
      .selectFrom('workspaces')
      .innerJoin('workspaceMembers', 'workspaces.id', 'workspaceMembers.workspaceId')
      .select(['workspaces.id', 'workspaces.name', 'workspaces.slug'])
      .where('workspaceMembers.userId', '=', userId)
      .execute()
  }
}
