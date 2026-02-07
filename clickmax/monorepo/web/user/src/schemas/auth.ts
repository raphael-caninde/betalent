import { z } from 'zod'

const emailValidation = z
  .string()
  .min(1, { message: 'email' })
  .email({ message: 'emailValidation' })

const AuthSchema = {
  signIn: z.object({
    email: emailValidation,
    password: z.string().min(1, { message: 'password' }),
    remember: z.boolean().optional(),
  }),

  verifyCode: z.object({
    email: emailValidation,
    code: z.string().min(6, { message: 'code' }),
  }),

  forgotPassword: z.object({
    email: emailValidation,
  }),

  verifyToken: z.object({
    email: emailValidation,
    token: z.string().min(6, { message: 'token' }),
  }),

  password: z
    .object({
      confirmNewPassword: z.string().min(1, { message: 'confirmNewPassword' }),
      password: z
        .string()
        .regex(/^.{8,32}$/, 'characterLimit')
        .regex(/[A-Z]/, 'capitalLetters')
        .regex(/[a-z]/, 'smallLetters')
        .regex(/\d/, 'oneNumber')
        .regex(/[-#$.%&*@!~]/, 'oneSpecialCharacter'),
    })
    .superRefine(({ password, confirmNewPassword }, ctx) => {
      if (password !== confirmNewPassword) {
        ctx.addIssue({
          code: 'custom',
          message: 'identicalPassword',
          path: ['confirmNewPasswordError'],
        })
      }
      if (!confirmNewPassword) {
        ctx.addIssue({
          code: 'custom',
          message: 'password',
          path: ['passwordError'],
        })
      }
    }),
}

export default AuthSchema
