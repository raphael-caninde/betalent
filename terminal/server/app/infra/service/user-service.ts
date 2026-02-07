import { NotFoundError, UpdateResourceError } from '~/server/errors'
import type { UserUpdate } from '../../core/models/user-model'
import type { UserRepository } from '../repository/user-repository'
import { getErrorMessage } from '~/server/errors/get-error-message'
import { RoleEnum } from '~/server/types/enums/role.enum'

export class UserService {
  constructor(private readonly repository: UserRepository) {}

  async updateUser(user: UserUpdate, workspaceId?: string) {
    try {
      return await this.repository.updateUser(user, workspaceId)
    } catch (error) {
      throw new UpdateResourceError(`Failed to update user with id ${user.id}: ${getErrorMessage(error)}`)
    }
  }

  async getById(id: string) {
    try {
      return await this.repository.getById(id)
    } catch (error) {
      throw new NotFoundError(`Failed to get user with id ${id}: ${getErrorMessage(error)}`)
    }
  }

  async getAll(params: { page?: number; limit?: number; name?: string; workspaceId?: string; email?: string }) {
    try {
      const { data, total, totalPages, page, limit } = await this.repository.getAll(params)
      const roleTranslations: Record<string, string> = {
        [RoleEnum.MAINTENANCE]: 'Manutenção',
        [RoleEnum.OPERATIONAL]: 'Operacional',
        [RoleEnum.SECURITY_LEADER]: 'Líder de Segurança',
        [RoleEnum.SECURITY_TST]: 'Segurança TST',
        [RoleEnum.COORDINATION]: 'Coordenação',
        [RoleEnum.ADMINISTRATOR]: 'Administrador',
      }
      const user = data.map((user) => ({
        ...user,
        roles: user.roles
          ? {
              ...user.roles,
              name: roleTranslations[user.roles.name as keyof typeof roleTranslations] || user.roles.name,
            }
          : null,
      }))

      return { data: user, total, totalPages, page, limit }
    } catch (error) {
      throw new NotFoundError(`Failed to get all users: ${getErrorMessage(error)}`)
    }
  }

  async delete(id: string): Promise<void> {
    try {
      await this.repository.delete(id)
    } catch (error) {
      throw new NotFoundError(`Failed to delete user with id ${id}: ${getErrorMessage(error)}`)
    }
  }

  async getWorkspaceMembers({ userId }: { userId: string }) {
    try {
      return await this.repository.getWorkspaceMembers({ userId })
    } catch (error) {
      throw new NotFoundError(`Failed to get terminal users: ${getErrorMessage(error)}`)
    }
  }
}
