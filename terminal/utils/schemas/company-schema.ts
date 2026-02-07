import { z } from 'zod/v4'
import { isValidCNPJ } from '../validators/is-valid-cnpj'

export const createCompanySchema = z.object({
  name: z.string({ message: 'O nome é obrigatório' }),
  cnpj: z.string({ message: 'O CNPJ é obrigatório' }).refine(isValidCNPJ, { message: 'CNPJ inválido' }).optional(),
  phone: z.string().optional(),
  email: z.email({ message: 'Email inválido' }).optional(),
  description: z.string().optional(),
})

export const updateCompanySchema = createCompanySchema.extend({
  id: z.uuid({ message: 'O ID deve ser um UUID válido' }),
})
