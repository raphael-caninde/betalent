import { catchError } from '@shared/lib/catch-errors.js'
import type { GroupDao } from '../dao/group-dao.js'
import type { OrganizationDao } from '../dao/organization-dao.js'
import type { PermissionDao } from '../dao/permission-dao.js'
import { GroupNotFound, PermissionNotFound } from '../exceptions.js'
import type { CreateGroupModel, UpdateGroupModel } from '../models.js'

export class GroupService {
  constructor(
    private readonly groupDao: GroupDao,
    private readonly permissionDao: PermissionDao,
    private readonly organizationDao: OrganizationDao,
  ) {}

  async create(userId: string, body: CreateGroupModel) {
    const { name, organizationId, permissionIds } = body

    const organizationUserId = await this.organizationDao.getOrganizationUserId(
      userId,
      organizationId,
    )

    const group = await this.groupDao.create(name, organizationUserId)

    try {
      await this.permissionDao.createGroupPermissions(permissionIds, group.id)
    } catch (err) {
      throw new PermissionNotFound()
    }

    return group
  }

  async get() {
    return await this.groupDao.get()
  }

  async getById(id: string) {
    const [error, group] = await catchError(this.groupDao.getById(id), [GroupNotFound])

    if (error) {
      throw new GroupNotFound()
    }

    return group
  }

  async delete(id: string) {
    const [error] = await catchError(this.groupDao.delete(id), [GroupNotFound])

    if (error) {
      throw new GroupNotFound()
    }
    return
  }

  async getByUserID(userId: string) {
    return await this.groupDao.getByUserID(userId)
  }

  async update(body: UpdateGroupModel, id: string) {
    const { name } = body
    const [error, group] = await catchError(this.groupDao.update(id, name), [GroupNotFound])

    if (error) {
      throw new GroupNotFound()
    }

    return group
  }
}
