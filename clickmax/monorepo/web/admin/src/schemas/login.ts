import { z } from 'zod'

const LoginSchema = z.object({
  email: z.string().min(1, 'email').email('Email deve ser válido'),
})

export default LoginSchema
