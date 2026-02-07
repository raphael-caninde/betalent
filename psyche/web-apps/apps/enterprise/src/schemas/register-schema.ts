import { z } from 'zod';

const RegisterSchema = z
	.object({
		fullName: z
			.string()
			.trim()
			.min(1, { message: 'auth.nameRequired' })
			.refine((value) => value.split(/\s+/).length >= 2, {
				message: 'auth.nameMin',
			}),

		email: z.string().trim().email({ message: 'auth.emailInvalid' }),

		password: z.string().trim().min(8, { message: 'auth.passwordMin' }),

		confirmPassword: z.string().trim(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: 'auth.passwordMismatch',
		path: ['confirmPassword'],
	});

export default RegisterSchema;
