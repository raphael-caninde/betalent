import { z } from 'zod'

const UserSchema = {
  profile: z.object({
    name: z.string().min(1, 'name'),
    email: z.string().min(1),
    phone: z.string(),
    cpf: z.string(),
    birthDate: z.date(),
    country: z.string(),
    city: z.string(),
    state: z.string(),
    street: z.string(),
    zipCode: z.string(),
    neighborhood: z.string(),
    complement: z.string().optional(),
    number: z.string(),
  }),
}

export default UserSchema
