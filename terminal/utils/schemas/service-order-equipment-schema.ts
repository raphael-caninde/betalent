import { z } from 'zod/v4'

export const createServiceOrderEquipmentSchema = z.object({
  equipmentIds: z
    .array(
      z.uuid({
        message: 'O ID do equipamento deve ser um UUID válido',
      }),
    )
    .nonempty({ message: 'A lista de equipamentos não pode estar vazia' }),
  serviceOrderId: z.uuid({ message: 'O ID da ordem de serviço deve ser um UUID válido' }),
})
