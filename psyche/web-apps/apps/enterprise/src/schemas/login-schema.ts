import { z } from 'zod';

const LoginSchema = z.object({
	email: z.string().email({ message: 'auth.emailInvalid' }),
	password: z.string().min(8, { message: 'auth.passwordMin' }),
});

export default LoginSchema;
