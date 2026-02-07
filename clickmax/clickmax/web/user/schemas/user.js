import { z } from 'zod'
const UserSchema = {
  resetPassword: z
    .object({
      currentPassword: z.string().min('1', { message: 'currentPassword' }),
      password: z
        .string()
        .regex(/^.{8,32}$/, 'characterLimit')
        .regex(/[A-Z]/, 'capitalLetters')
        .regex(/[a-z]/, 'smallLetters')
        .regex(/\d/, 'oneNumber')
        .regex(/[-#$.%&*@!~]/, 'oneSpecialCharacter'),
    })
    .superRefine(({ oldPassword, password }, ctx) => {
      if (oldPassword === password) {
        ctx.addIssue({
          code: 'custom',
          message: 'identicalPassword',
          path: ['confirmPasswordError'],
        })
      }
      if (!password) {
        ctx.addIssue({
          code: 'custom',
          message: 'newPassword',
          path: ['passwordError'],
        })
      }
    }),
  profile: z.object({
    name: z.string().min('1', 'name'),
    email: z.string().min('1'),
    phone: z.string().min('1'),
    cpf: z.string().min('1').optional(),
    birthDate: z.date().optional(),
    country: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    street: z.string().optional(),
    zipCode: z.string().optional(),
    neighborhood: z.string().optional(),
    complement: z.string().optional(),
    number: z.string().optional(),
  })
}

export default UserSchema
