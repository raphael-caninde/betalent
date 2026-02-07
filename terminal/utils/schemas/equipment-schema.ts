import { z } from 'zod/v4'

export const createEquipmentSchema = z.object({
  name: z.string({ message: 'O nome é obrigatório' }),
  code: z.string().optional(),
})

export const createEquipmentSchemaLote = z.object({
  equipments: z.array(createEquipmentSchema),
})

export const updateEquipmentSchema = createEquipmentSchema.extend({
  id: z.uuid({ message: 'A área deve ser informada' }),
})
