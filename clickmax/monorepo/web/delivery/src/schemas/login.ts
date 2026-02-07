import { z } from 'zod'

const LoginSchema = z.object({
  email: z.string().min(1, 'email'),
})

export default LoginSchema
