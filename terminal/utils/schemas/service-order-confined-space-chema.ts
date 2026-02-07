import { z } from 'zod/v4'

export const updateServiceOrderConfinedSpaceSchema = z.object({
  safetyObserverId: z.uuid({ message: 'O ID do observador deve ser um UUID válido' }).optional(),
  entrySupervisorId: z.uuid({ message: 'O ID do supervisor deve ser um UUID válido' }).optional(),
  confinedSpaceId: z.uuid({ message: 'O ID do espaço confinado deve ser um UUID válido' }).optional(),
  lastContainedProduct: z.string().nullable().transform((val) => val ?? '').default(''),
})
