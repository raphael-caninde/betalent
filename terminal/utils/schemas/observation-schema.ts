import { z } from 'zod/v4'

export const createObservationsSchema = z.object({
  serviceOrderId: z.uuid({ message: 'O ID da ordem de serviço deve ser um UUID válido' }),
  description: z.string({ message: 'A descrição é obrigatória' }),
})

export const updateObservationsSchema = z.object({
  description: z.string({ message: 'A descrição é obrigatória' }),
})
