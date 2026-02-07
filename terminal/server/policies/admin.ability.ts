import type { Role } from '../app/core/models/role-model'
import type { User } from '../app/core/models/user-model'
import { RoleEnum } from '../types/enums/role.enum'

export const seeResourceAbility = defineAbility(() => true)

export const crudAbility = defineAbility((user: User, role: Role) => {
  if (user.roleId !== role.id || (role.name !== RoleEnum.ADMINISTRATOR && role.name !== RoleEnum.MAINTENANCE)) {
    return deny({
      statusCode: 403,
      message: 'Você não tem permissão para realizar esta ação.',
    })
  }
  return allow()
})

export const modifyIfCreatorAbility = defineAbility((user: User, createdBy: string) => {
  if (createdBy !== user.employeeId) {
    return deny({
      statusCode: 403,
      message: 'Você só pode modificar recursos que você criou.',
    })
  }
  return allow()
})
