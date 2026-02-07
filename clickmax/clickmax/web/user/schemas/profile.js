import { z } from 'zod'

const ProfileSchema = {
  payment: z.object({
    cardName: z.string().min('1'),
    cpfCnpjHolder: z.string().min('11'),
    cardNumber: z.string().min('1'),
    validity: z
      .string()
      .regex(/^(0[1-9]|1[0-2])\/\d{2}$/),
    cvv: z.string().min('3'),
  }),
}

export default ProfileSchema
