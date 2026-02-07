import { z } from 'zod'

const UserSchema = {
  create: z.object({
    firstName: z.string().min(1, 'Nome é obrigatório'),
    lastName: z.string().min(1, 'Sobrenome é obrigatório'),
    email: z.string().email({ message: 'Email inválido' }),
    phone: z
      .string()
      .optional()
      .or(z.literal(''))
      .refine((val) => !val || /^\+\d{1,3}\s?\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/.test(val), {
        message: 'Telefone inválido',
      }),
    cpf: z
      .string()
      .optional()
      .or(z.literal(''))
      .refine((val) => !val || /^\d{3}\.\d{3}\.\d{3}-\d{2}$/.test(val), {
        message: 'CPF inválido',
      }),
    plan: z.string().min(1, 'Plano é obrigatório'),
  }),
}

export default UserSchema
