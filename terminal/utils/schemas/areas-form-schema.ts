import { z } from 'zod/v4'

export const areaFormSchema = z.object({
  name: z.string({ error: 'O nome é obrigatório' }),
  description: z.string().optional(),
})
