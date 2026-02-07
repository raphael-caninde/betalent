import { z } from 'zod/v4'
import { TeamTypeEnum } from '~/server/types/enums/team-type.enum'

export const createServiceOrderTeamSchema = z.object({
  serviceOrderId: z.uuid({ message: 'O ID da ordem de serviço deve ser um UUID válido' }),
  employeeIds: z
    .array(z.uuid({ message: 'O ID do funcionário deve ser um UUID válido' }))
    .nonempty({ message: 'A lista de funcionários não pode estar vazia' }),
  teamType: z
    .enum(Object.values(TeamTypeEnum) as [TeamTypeEnum, ...TeamTypeEnum[]], {
      message: ` O tipo de equipe deve ser um dos seguintes: ${Object.values(TeamTypeEnum).join(', ')}`,
    })
    .default(TeamTypeEnum.EXECUTANTE),
})

export const removeServiceOrderTeamSchema = z.object({
  serviceOrderId: z.uuid({ message: 'O ID da ordem de serviço deve ser um UUID válido' }),
  employeeIds: z
    .array(z.uuid({ message: 'O ID do funcionário deve ser um UUID válido' }))
    .nonempty({ message: 'A lista de funcionários não pode estar vazia' }),
})
