import { catchError } from '@shared/lib/catch-errors.js'
import type { PermissionDao } from '../dao/permission-dao.js'
import { GroupNotFound } from '../exceptions.js'
import type { CreateGroupPermissionsModel } from '../models.js'

export class PermissionService {
  constructor(private readonly permissionDao: PermissionDao) {}

  async createGroupPermission(body: CreateGroupPermissionsModel, groupId: string) {
    const { permissionIds } = body
    const [error, permissionGroups] = await catchError(
      this.permissionDao.createGroupPermissions(permissionIds, groupId),
      [GroupNotFound],
    )

    if (error) {
      throw new GroupNotFound()
    }

    return permissionGroups
  }

  async deleteGroupPermission(permissionGroupId: string) {
    const [error] = await catchError(this.permissionDao.deleteGroupPermission(permissionGroupId), [
      GroupNotFound,
    ])

    if (error) {
      throw new GroupNotFound()
    }

    return
  }

  async getGroupPermission(groupId: string) {
    const [error, permissions] = await catchError(this.permissionDao.getGroupPermissions(groupId), [
      GroupNotFound,
    ])

    if (error) {
      throw new GroupNotFound()
    }

    return permissions
  }

  async getPermissions() {
    return await this.permissionDao.findAll()
  }
}
