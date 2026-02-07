import { z } from 'zod/v4'

export const createDocumentTypeSchema = z.object({
  name: z.string({ message: 'O nome é obrigatório' }),
  description: z.string({ message: 'A descrição é obrigatória' }).optional(),
})

export const updateDocumentTypeSchema = createDocumentTypeSchema.extend({
  id: z.uuid({ message: 'O ID deve ser um UUID válido' }),
})
