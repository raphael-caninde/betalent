import type { Role } from '../app/core/models/role-model'
import type { User } from '../app/core/models/user-model'
import { RoleEnum } from '../types/enums/role.enum'

export const createServiceOrderAbility = defineAbility((user: User, role: Role) => {
  if (user.roleId !== role.id || (role.name !== RoleEnum.ADMINISTRATOR && role.name !== RoleEnum.MAINTENANCE)) {
    return deny({
      statusCode: 403,
      message: 'Você não tem permissão para realizar esta ação.',
    })
  }
  return allow()
})

export const approveServiceOrderAbility = defineAbility((user: User, role: Role, currentStep: number) => {
  if (user.roleId !== role.id) {
    return deny({
      statusCode: 403,
      message: 'Você não tem permissão para aprovar esta ordem de serviço.',
    })
  }

  if (role.name === RoleEnum.ADMINISTRATOR) {
    return allow()
  }

  switch (currentStep) {
    case 1:
      if (role.name === RoleEnum.MAINTENANCE) {
        return allow()
      }
      break
    case 2:
      if (role.name === RoleEnum.OPERATIONAL) {
        return allow()
      }
      break
    case 3:
      if (role.name === RoleEnum.SECURITY_LEADER) {
        return allow()
      }
      break
    case 4:
      if (role.name === RoleEnum.COORDINATION) {
        return allow()
      }
      break
    case 5:
      if (role.name === RoleEnum.SECURITY_TST) {
        return allow()
      }
      break
    default:
      break
  }

  return deny({
    statusCode: 403,
    message: 'Você não tem permissão para aprovar esta ordem de serviço nesta etapa.',
  })
})

export const addEquipmentInOrderAbility = defineAbility((user: User, role: Role) => {
  if (
    user.roleId !== role.id ||
    (role.name !== RoleEnum.ADMINISTRATOR &&
      role.name !== RoleEnum.SECURITY_TST &&
      role.name !== RoleEnum.MAINTENANCE &&
      role.name !== RoleEnum.SECURITY_LEADER)
  ) {
    return deny({
      statusCode: 403,
      message: 'Você não tem permissão para realizar esta ação.',
    })
  }
  return allow()
})

export const addTeamInOrderAbility = defineAbility((user: User, role: Role) => {
  if (
    user.roleId !== role.id ||
    (role.name !== RoleEnum.ADMINISTRATOR &&
      role.name !== RoleEnum.SECURITY_TST &&
      role.name !== RoleEnum.SECURITY_LEADER &&
      role.name !== RoleEnum.MAINTENANCE)
  ) {
    return deny({
      statusCode: 403,
      message: 'Você não tem permissão para realizar esta ação.',
    })
  }
  return allow()
})
