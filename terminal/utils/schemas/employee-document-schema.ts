import { z } from 'zod/v4'

export const createEmployeeDocumentSchema = z.object({
  employeeId: z.uuid({ message: 'O ID do funcionário deve ser um UUID válido' }),
  documentTypeId: z.uuid({ message: 'O ID do tipo do documento deve ser um UUID válido' }),
  documentExpirationDate: z.coerce.date({ message: 'A data de expiração do documento deve ser uma data válida' }),
  url: z.string({ message: 'A URL do documento é obrigatória' }),
})
