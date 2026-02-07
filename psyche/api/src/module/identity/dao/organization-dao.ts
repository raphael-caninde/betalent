import type { KyselyDb } from '@shared/database/plugin.js'
import { MissingParameter } from '@shared/http/error-handler.js'
import {
  GroupNotFound,
  OrganizationNotFound,
  OrganizationUserNotFound,
  UserAlreadyExists,
  UserNotFound,
} from '../exceptions.js'
import type { CreateOrganizationModel, UpdateOrganizationModel } from '../models.js'

export class OrganizationDao {
  constructor(private readonly db: KyselyDb) {}

  async getOrganizations() {
    return await this.db
      .selectFrom('identity.organizations as organizations')
      .where('organizations.deletedAt', 'is', null)
      .select(['organizations.id', 'organizations.name', 'organizations.createdAt'])
      .execute()
  }

  async getOrganizationsByUserId(userId: string) {
    if (!userId) {
      throw new MissingParameter('userId')
    }

    return await this.db
      .selectFrom('identity.organizationUsers')
      .innerJoin(
        'identity.organizations',
        'identity.organizations.id',
        'identity.organizationUsers.organizationId',
      )
      .select(['identity.organizations.id', 'identity.organizations.name'])
      .where('identity.organizationUsers.userId', '=', userId)
      .execute()
  }

  async createOrganization(body: CreateOrganizationModel, userId: string) {
    const organization = await this.db
      .insertInto('identity.organizations')
      .values(body)
      .returning(['id', 'name', 'createdAt'])
      .executeTakeFirstOrThrow()

    const organizationUsers = await this.db
      .insertInto('identity.organizationUsers')
      .values({
        organizationId: organization.id,
        userId,
      })
      .returning(['id'])
      .executeTakeFirstOrThrow()

    const permissions = await this.db.selectFrom('identity.permissions').select('id').execute()

    await this.db
      .insertInto('identity.organizationUserPermissions')
      .values(
        permissions.map((permission) => ({
          permissionId: permission.id,
          organizationUserId: organizationUsers.id,
        })),
      )
      .execute()

    return organization
  }

  async updateOrganization(id: string, body: UpdateOrganizationModel) {
    return await this.db
      .updateTable('identity.organizations')
      .where('identity.organizations.id', '=', id)
      .where('deletedAt', 'is', null)
      .set(body)
      .returning(['id', 'name', 'createdAt'])
      .executeTakeFirstOrThrow(() => new OrganizationNotFound())
  }

  async deleteOrganization(id: string) {
    await this.db
      .updateTable('identity.organizationUsers')
      .where('organizationId', '=', id)
      .where('deletedAt', 'is', null)
      .set({ deletedAt: new Date() })
      .execute()

    const result = await this.db
      .updateTable('identity.organizations')
      .where('id', '=', id)
      .where('deletedAt', 'is', null)
      .set({ deletedAt: new Date() })
      .returning('id')
      .executeTakeFirst()

    if (!result) throw new OrganizationNotFound()
  }

  async getOrganizationUserId(userId: string, organizationId: string) {
    const record = await this.db
      .selectFrom('identity.organizationUsers')
      .select('id')
      .where('userId', '=', userId)
      .where('organizationId', '=', organizationId)
      .where('deletedAt', 'is', null)
      .executeTakeFirst()

    if (!record) {
      throw new UserNotFound()
    }

    return record.id
  }

  async getUsersWithGroups(organizationId: string, options: { offset: number; limit: number }) {
    const rows = await this.db
      .selectFrom('identity.organizations')
      .innerJoin(
        'identity.organizationUsers',
        'identity.organizations.id',
        'identity.organizationUsers.organizationId',
      )
      .innerJoin('identity.users', 'identity.organizationUsers.userId', 'identity.users.id')
      .innerJoin(
        'identity.organizationUserGroups',
        'identity.organizationUsers.id',
        'identity.organizationUserGroups.organizationUserId',
      )
      .innerJoin('identity.groups', 'identity.organizationUserGroups.groupId', 'identity.groups.id')
      .where('identity.organizations.deletedAt', 'is', null)
      .where('identity.users.deletedAt', 'is', null)
      .where('identity.organizations.id', '=', organizationId)
      .select(({ fn }) => [
        fn.countAll().over().$castTo<number>().as('total'),
        'identity.organizationUsers.id as orgUserId',
        'identity.users.firstName',
        'identity.users.email',
        'identity.groups.name as groupName',
        'identity.groups.id as groupId',
      ])
      .offset(options.offset)
      .limit(options.limit)
      .execute()

    return rows
  }

  async createUser(organizationId: string, userId: string, groupId: string) {
    return await this.db.transaction().execute(async (db) => {
      const organizationUser = await db
        .insertInto('identity.organizationUsers')
        .values({ organizationId, userId })
        .returning([
          'identity.organizationUsers.id',
          'identity.organizationUsers.userId',
          'identity.organizationUsers.organizationId',
        ])
        .executeTakeFirst()
        .catch(() => {
          throw new UserAlreadyExists()
        })

      if (!organizationUser) return

      await db
        .insertInto('identity.organizationUserGroups')
        .values({ groupId, organizationUserId: organizationUser.id })
        .executeTakeFirst()
        .catch(() => {
          throw new GroupNotFound()
        })

      return organizationUser
    })
  }

  async deleteUser(orgUserId: string) {
    return await this.db
      .deleteFrom('identity.organizationUsers')
      .where('identity.organizationUsers.id', '=', orgUserId)
      .returning('id')
      .executeTakeFirstOrThrow(() => new OrganizationUserNotFound())
  }

  async getUser(orgUserId: string) {
    return await this.db
      .selectFrom('identity.organizationUsers')
      .innerJoin('identity.users', 'identity.organizationUsers.userId', 'identity.users.id')
      .leftJoin(
        'identity.organizationUserGroups',
        'identity.organizationUsers.id',
        'identity.organizationUserGroups.organizationUserId',
      )
      .leftJoin('identity.groups', 'identity.organizationUserGroups.groupId', 'identity.groups.id')
      .where('identity.organizationUsers.id', '=', orgUserId)
      .where('identity.users.deletedAt', 'is', null)
      .select([
        'identity.organizationUsers.id as orgUserId',
        'identity.users.firstName',
        'identity.users.email',
        'identity.groups.name as groupName',
        'identity.groups.id as groupId',
      ])
      .executeTakeFirstOrThrow()
  }
}
