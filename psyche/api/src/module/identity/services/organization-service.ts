import { catchError } from '@shared/lib/catch-errors.js'
import type { GroupDao } from '../dao/group-dao.js'
import type { OrganizationDao } from '../dao/organization-dao.js'
import type { UserDao } from '../dao/user-dao.js'
import {
  GroupNotFound,
  OrganizationNotFound,
  OrganizationUserNotFound,
  UserAlreadyExists,
  UserNotFound,
} from '../exceptions.js'
import type {
  CreateOrganizationModel,
  CreateOrganizationUserModel,
  UpdateOrgUserGroupModel,
  UpdateOrganizationModel,
} from '../models.js'

export class OrganizationService {
  constructor(
    private readonly organizationDao: OrganizationDao,
    private readonly userDao: UserDao,
    private readonly groupDao: GroupDao,
  ) {}

  async getOrganization() {
    const organization = await this.organizationDao.getOrganizations()

    return organization
  }

  async getOrganizationsByUserId(id: string) {
    const organizations = await this.organizationDao.getOrganizationsByUserId(id)

    return organizations
  }

  async createOrganization(body: CreateOrganizationModel, userId: string) {
    const organization = await this.organizationDao.createOrganization(body, userId)
    return organization
  }

  async updateOrganization(organizationId: string, body: UpdateOrganizationModel) {
    const [error, organization] = await catchError(
      this.organizationDao.updateOrganization(organizationId, body),
      [OrganizationNotFound],
    )

    if (error) {
      throw new OrganizationNotFound()
    }

    return organization
  }

  async deleteOrganization(organizationId: string) {
    const [error] = await catchError(this.organizationDao.deleteOrganization(organizationId), [
      OrganizationNotFound,
    ])

    if (error) {
      throw new OrganizationNotFound()
    }

    return true
  }

  async getUsers(organizationId: string, options: { offset: number; limit: number }) {
    const [error, users] = await catchError(
      this.organizationDao.getUsersWithGroups(organizationId, options),
    )

    if (error) {
      throw new Error()
    }

    return users.map(({ orgUserId, firstName, groupId, groupName, total, email }) => ({
      orgUserId,
      name: firstName,
      email,
      total,
      group: {
        id: groupId,
        name: groupName,
      },
    }))
  }

  async createUser(body: CreateOrganizationUserModel, organizationId: string) {
    const { email, groupId } = body

    const [userError, user] = await catchError(this.userDao.getUserByEmail(email), [UserNotFound])

    if (userError) {
      throw new UserNotFound()
    }

    const [error, orgUser] = await catchError(
      this.organizationDao.createUser(organizationId, user.id, groupId),
    )

    if (error && error instanceof UserAlreadyExists) {
      throw new UserAlreadyExists()
    }

    if (error && error instanceof GroupNotFound) {
      throw new GroupNotFound()
    }

    if (!orgUser) throw new Error()

    const { id: gId, name: gName } = await this.groupDao.getById(groupId)
    return {
      orgUserId: orgUser.id,
      name: user.firstName,
      email: user.email,
      group: { id: gId, name: gName },
    }
  }

  async deleteUser(organizationUserId: string) {
    const [error] = await catchError(this.organizationDao.deleteUser(organizationUserId))

    if (error) {
      throw new OrganizationUserNotFound()
    }
  }

  async updateUser(body: UpdateOrgUserGroupModel, orgUserId: string) {
    const { groupId } = body

    const [error] = await catchError(this.groupDao.setUser(orgUserId, groupId))

    if (error && error instanceof GroupNotFound) {
      throw new GroupNotFound()
    }

    if (error && error instanceof OrganizationUserNotFound) {
      throw new OrganizationUserNotFound()
    }

    const { firstName, email } = await this.organizationDao.getUser(orgUserId)

    const { id: gId, name: gName } = await this.groupDao.getById(groupId)
    return {
      orgUserId,
      email: email,
      name: firstName,
      group: { id: gId, name: gName },
    }
  }
}
