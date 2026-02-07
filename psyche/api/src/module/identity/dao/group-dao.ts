import type { KyselyDb } from '@shared/database/plugin.js'
import { MissingParameter } from '@shared/http/error-handler.js'
import { GroupNotFound, OrganizationUserNotFound } from '../exceptions.js'

export class GroupDao {
  constructor(private readonly db: KyselyDb) {}

  async getByUserID(userId: string) {
    if (!userId) throw new MissingParameter('userId')

    return this.db
      .selectFrom('identity.organizationUsers')
      .innerJoin(
        'identity.organizationUserGroups',
        'identity.organizationUsers.id',
        'identity.organizationUserGroups.organizationUserId',
      )
      .innerJoin('identity.groups', 'identity.organizationUserGroups.groupId', 'identity.groups.id')
      .select(['identity.groups.id', 'identity.groups.name', 'identity.groups.createdAt'])
      .where('identity.organizationUsers.userId', '=', userId)
      .where('identity.groups.deletedAt', 'is', null)
      .execute()
  }

  async create(name: string, organizationUserId: string) {
    return this.db.transaction().execute(async (trx) => {
      const group = await trx
        .insertInto('identity.groups')
        .values({ name })
        .returning(['id', 'name', 'createdAt'])
        .executeTakeFirstOrThrow()

      await trx
        .insertInto('identity.organizationUserGroups')
        .values({
          groupId: group.id,
          organizationUserId: organizationUserId,
        })
        .execute()

      return { ...group, organizationUserId }
    })
  }

  async update(groupId: string, name: string) {
    return this.db
      .updateTable('identity.groups')
      .where('id', '=', groupId)
      .where('identity.groups.deletedAt', 'is', null)
      .set({ name, updatedAt: new Date() })
      .returning(['id', 'name', 'createdAt'])
      .executeTakeFirstOrThrow(() => new GroupNotFound())
  }

  async delete(groupId: string) {
    return this.db
      .updateTable('identity.groups')
      .where('id', '=', groupId)
      .set({ deletedAt: new Date() })
      .executeTakeFirstOrThrow(() => new GroupNotFound())
  }

  async getById(groupId: string) {
    const group = await this.db
      .selectFrom('identity.groups')
      .select(['id', 'name', 'createdAt', 'deletedAt', 'updatedAt'])
      .where('id', '=', groupId)
      .executeTakeFirstOrThrow(() => new GroupNotFound())
    return group
  }

  async setUser(organizationUserId: string, groupId: string) {
    const userGroup = await this.db
      .selectFrom('identity.organizationUserGroups')
      .where('identity.organizationUserGroups.organizationUserId', '=', organizationUserId)
      .select(['id'])
      .executeTakeFirstOrThrow(() => new OrganizationUserNotFound())

    if (userGroup) {
      await this.db
        .deleteFrom('identity.organizationUserGroups')
        .where('identity.organizationUserGroups.id', '=', userGroup.id)
        .execute()
    }

    return await this.db
      .insertInto('identity.organizationUserGroups')
      .values({ groupId, organizationUserId })
      .execute()
      .catch(() => {
        throw new GroupNotFound()
      })
  }

  async get() {
    return await this.db
      .selectFrom('identity.groups')
      .where('identity.groups.deletedAt', 'is', null)
      .select(['identity.groups.id', 'identity.groups.name', 'identity.groups.createdAt'])
      .execute()
  }
}
