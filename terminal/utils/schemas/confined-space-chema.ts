import { z } from 'zod/v4'

export const createConfinedSpaceSchema = z.object({
  name: z.string(),
  tag: z.string().optional(),
})

export const updateConfinedSpaceSchema = createConfinedSpaceSchema.extend({
  id: z.uuid({ message: 'O ID deve ser um UUID válido' }),
})
