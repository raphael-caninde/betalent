import * as yup from 'yup'

export default class AuthSchema {
	static singIn = yup.object({
		email: yup.string().required(),
		password: yup.string().required(),
	})

	static signUp = yup.object({
		name: yup
			.string()
			.matches(
				/^[a-zA-ZÀ-ÿ\s]+$/,
				'Nome inválido. Utilize apenas letras, sem pontos, apóstrofos e hífens.'
			)
			.required('O nome é obrigatório.'),
		instagram: yup
			.string()
			.optional(),
		email: yup.string().email().required(),
		emailConfirmation: yup
			.string()
			.email()
			.required()
			.test(
				'passwords-match',
				'Os emails precisam ser iguais',
				function (value) {
					return this.parent.email === value
				}
			),
		telephone: yup.string().required(),
		password: yup.string().required().min(4),
		passwordConfirmation: yup
			.string()
			.required()
			.test(
				'passwords-match',
				'As senhas precisam ser iguais',
				function (value) {
					return this.parent.password === value
				}
			),
	})

  static whatsappLogin = yup.object({
    email: yup.string().email('Email inválido').required('Email é obrigatório'),
    whatsPassword: yup
      .string()
      .length(6, 'O código deve ter 6 dígitos')
      .required('Código é obrigatório'),
  })
}
