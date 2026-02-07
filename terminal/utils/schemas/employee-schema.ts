import { z } from 'zod'

export const createEmployeeSchema = z.object({
  name: z.string({ message: 'O nome é obrigatório' }).min(1, { message: 'O nome é obrigatório' }),
  email: z.string({ message: 'O email é obrigatório' }).email({ message: 'O email deve ser válido' }),
  registration: z.string().min(1, { message: 'O registro é obrigatório' }),
  companyId: z.string().uuid({ message: 'A empresa deve ser um UUID válido' }),
  jobTitle: z.string().min(1, { message: 'O cargo é obrigatório' }),
  roleId: z.string().uuid({ message: 'A role deve ser um UUID válido' }).optional(),
  password: z
    .string()
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/, {
      message: 'A senha não atende aos requisitos mínimos de segurança',
    })
    .optional(),
})

export const updateEmployeSchema = createEmployeeSchema.extend({
  id: z.string().uuid({ message: 'O ID deve ser um UUID válido' }),
})
