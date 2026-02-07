import { Schemas } from '@/helpers'
import * as yup from 'yup'

export default class ForgotPasswordSchema {
	static sendCode = yup.object({
		email: Schemas.email,
	})

	static changePassword = yup.object({
		token: yup.string().required('O token é obrigatório'),
		password: Schemas.password,
		passwordConfirmation: Schemas.password.oneOf(
			[yup.ref('password')],
			'As senhas devem coincidir'
		),
	})
}
