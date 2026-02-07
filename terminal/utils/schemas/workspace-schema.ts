import { z } from 'zod/v4'
export const createWorkspaceSchema = z.object({
  name: z.string({ error: 'O nome é obrigatório' }),
})
