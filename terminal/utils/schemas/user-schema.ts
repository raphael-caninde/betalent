import { z } from 'zod/v4'

export const createUserchema = z.object({
  name: z.string({ message: 'Nome é obrigatório' }),
  email: z.email({ message: 'Email deve ser válido' }),
  roleId: z.uuid({ message: 'O role deve ser um UUID válido' }),
  employeeId: z.uuid({ message: 'Funcionário deve ser um UUID válido' }).optional(),
})

export const updateUserSchema = createUserchema.extend({
  id: z.string({ message: 'O ID deve ser um UUID válido' }),
})
