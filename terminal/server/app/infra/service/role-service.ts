import type { RoleRepository } from '../repository/role-repository'
import type { Role } from '../../core/models/role-model'
import { NotFoundError } from '~/server/errors'
import { RoleEnum } from '~/server/types/enums/role.enum'

export class RoleService {
  constructor(private readonly repository: RoleRepository) {}

  async getById(id: string): Promise<Role> {
    const role = await this.repository.getById(id)

    if (!role) {
      throw new NotFoundError('Role not found')
    }
    return role
  }

  async getAll(): Promise<Role[]> {
    const roles = await this.repository.getAll()

    const roleTranslations: Record<string, string> = {
      [RoleEnum.MAINTENANCE]: 'Manutenção',
      [RoleEnum.OPERATIONAL]: 'Operacional',
      [RoleEnum.SECURITY_LEADER]: 'Líder de Segurança',
      [RoleEnum.SECURITY_TST]: 'Segurança TST',
      [RoleEnum.COORDINATION]: 'Coordenação',
      [RoleEnum.ADMINISTRATOR]: 'Administrador',
    }
    return roles.map((role) => ({
      ...role,
      name: roleTranslations[role.name as keyof typeof roleTranslations] || role.name,
    }))
  }
}
