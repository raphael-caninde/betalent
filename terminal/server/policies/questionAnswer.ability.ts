import type { Role } from '../app/core/models/role-model'
import type { User } from '../app/core/models/user-model'
import { RoleEnum } from '../types/enums/role.enum'
import { SectionTypeEnum } from '../types/enums/section-type.enum'

export const questionAnswerAbility = defineAbility((user: User, role: Role, questionSection: string) => {
  if (user.roleId !== role.id) {
    return deny({
      statusCode: 403,
      message: 'Você não tem permissão para realizar esta ação.',
    })
  }

  if (role.name === RoleEnum.ADMINISTRATOR) {
    return allow()
  }

  switch (questionSection) {
    case SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE ||
      SectionTypeEnum.AVALIACAO_DO_EQUIPAMENTO_AMBIENTE_OU_LINHA:
      if (role.name === RoleEnum.OPERATIONAL) {
        return allow()
      }
      break
    case SectionTypeEnum.PLANEJAMENTO_DA_TAREFA_IDENTIFICACAO_DOS_RISCOS ||
      SectionTypeEnum.PROTECOES_NECESSARIAS_PROVIDENCIAS ||
      SectionTypeEnum.OUTRAS_PROVIDENCIAS_VERIFICACOES ||
      SectionTypeEnum.NECEDIDADE_DO_USO_DE_EPI ||
      SectionTypeEnum.REVALIDACAO_DA_PT:
      if (role.name === RoleEnum.SECURITY_TST) {
        return allow()
      }
      break
    case SectionTypeEnum.ANEXOS_A_SEREM_UTILIZADOS || SectionTypeEnum.ANEXOS_DA_OPERACAO:
      if (role.name === RoleEnum.MAINTENANCE || role.name === RoleEnum.SECURITY_LEADER) {
        return allow()
      }
      break

    default:
      break
  }

  return deny({
    statusCode: 403,
    message: 'Você não tem permissão para realizar esta ação.',
  })
})

export const addEquipmentInOrderAbility = defineAbility((user: User, role: Role) => {
  if (
    user.roleId !== role.id ||
    (role.name !== RoleEnum.ADMINISTRATOR &&
      role.name !== RoleEnum.SECURITY_TST &&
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
      role.name !== RoleEnum.SECURITY_LEADER)
  ) {
    return deny({
      statusCode: 403,
      message: 'Você não tem permissão para realizar esta ação.',
    })
  }
  return allow()
})
