import type { KyselyDb } from '@shared/database/plugin.js'
import { MissingParameter } from '@shared/http/error-handler.js'
import { GroupNotFound } from '../exceptions.js'

export class PermissionDao {
  constructor(private readonly db: KyselyDb) {}

  async getUserPermissions(userId: string) {
    if (!userId) {
      throw new MissingParameter('userId')
    }

    return await this.db
      .selectFrom('identity.organizationUsers')
      .innerJoin(
        'identity.organizationUserPermissions',
        'identity.organizationUsers.id',
        'identity.organizationUserPermissions.organizationUserId',
      )
      .innerJoin(
        'identity.permissions',
        'identity.organizationUserPermissions.permissionId',
        'identity.permissions.id',
      )
      .select([
        'identity.permissions.action',
        'identity.permissions.subject',
        'identity.permissions.conditions',
        'identity.permissions.inverted',
      ])
      .where('identity.organizationUsers.userId', '=', userId)
      .execute()
  }

  async createGroupPermissions(permissionIDs: string[], groupId: string) {
    return this.db.transaction().execute(async (trx) => {
      await trx
        .selectFrom('identity.groups')
        .select('id')
        .where('id', '=', groupId)
        .where('deletedAt', 'is', null)
        .executeTakeFirstOrThrow(() => new GroupNotFound())

      return await trx
        .insertInto('identity.permissionGroups')
        .values(
          permissionIDs.map((permission) => ({
            permissionId: permission,
            groupId: groupId,
          })),
        )
        .returning([
          'identity.permissionGroups.id',
          'identity.permissionGroups.permissionId',
          'identity.permissionGroups.groupId',
          'identity.permissionGroups.createdAt',
        ])
        .execute()
    })
  }

  async getGroupPermissions(id: string) {
    return await this.db
      .selectFrom('identity.permissionGroups')
      .innerJoin('identity.groups', 'identity.permissionGroups.groupId', 'identity.groups.id')
      .innerJoin(
        'identity.permissions',
        'identity.permissionGroups.permissionId',
        'identity.permissions.id',
      )
      .select([
        'identity.permissionGroups.id',
        'identity.permissions.action',
        'identity.permissions.subject',
        'identity.permissions.conditions',
        'identity.permissions.inverted',
        'identity.groups.name',
      ])
      .where('identity.permissionGroups.groupId', '=', id)
      .where('identity.groups.deletedAt', 'is', null)
      .where('identity.permissionGroups.deletedAt', 'is', null)
      .execute()
  }

  async deleteGroupPermission(permissionGroupId: string) {
    return this.db.transaction().execute(async (trx) => {
      const permissionGroup = await trx
        .selectFrom('identity.permissionGroups')
        .select(['id', 'groupId'])
        .where('id', '=', permissionGroupId)
        .where('deletedAt', 'is', null)
        .executeTakeFirst()

      if (!permissionGroup) {
        throw new GroupNotFound()
      }

      await trx
        .updateTable('identity.permissionGroups')
        .where('id', '=', permissionGroupId)
        .set({ deletedAt: new Date() })
        .execute()
    })
  }

  async findAll() {
    return await this.db
      .selectFrom('identity.permissions')
      .select([
        'identity.permissions.id',
        'identity.permissions.action',
        'identity.permissions.subject',
        'identity.permissions.conditions',
        'identity.permissions.inverted',
      ])
      .execute()
  }
}
