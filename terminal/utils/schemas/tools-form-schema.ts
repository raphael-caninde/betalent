import { z } from 'zod/v4'

export const toolsFormSchema = z.object({
  name: z.string({ error: 'O nome é obrigatório' }),
  code: z.string().optional(),
  areaId: z.string({ error: 'A área é obrigatória' }),
})
