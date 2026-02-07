import { z } from 'zod/v4'
export const createAreaSchema = z.object({
  name: z.string({ message: 'O nome é obrigatório' }),
  latitude: z.string({ message: 'A latitude é obrigatória' }),
  longitude: z.string({ message: 'A longitude é obrigatória' }),
})

export const updateAreaSchema = createAreaSchema.extend({
  id: z.uuid({ error: 'O ID deve ser um UUID válido' }),
})
