import * as yup from 'yup'

export default class Schemas {
	public static email = yup.string().email().required('O email é obrigatório')

	public static password = yup
		.string()
		.required('A senha é obrigatória')
		.min(8, 'A senha deve conter pelo menos 8 caracteres')
		.max(108, 'A senha deve conter no máximo 108 caracteres')
		.test({
			message:
				'A senha deve conter pelo menos uma letra maiúscula, uma letra minúscula, um numero e um caractere especial.',
			test: (value) =>
				!!value.match(
					/^(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9])(?=.*[ !"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]).*/
				),
		})

	public static passwordConfirmation = yup
		.string()
		.oneOf([yup.ref('password')], 'As senhas devem ser iguais')

	public static title = yup.string().required('O título é obrigatório')

	public static address = yup.string().required('O endereço é obrigatório')

	public static completeName = yup.string().required('O nome é obrigatório')

	public static phone = yup.string().required('O telefone é obrigatório')

	public static text = yup.string().required('O campo é obrigatório')

	public static occurredAt = yup
		.date()
		.typeError('A data do evento é obrigatória e deve ser uma data válida')
		.required('A data do evento é obrigatória')

	public static eventTime = yup
		.string()
		.typeError('A data do evento é obrigatória e deve ser uma data válida')
		.required('A Hora do evento é obrigatória')

	public static file = yup.mixed()

	public static teamId = yup.string().optional()

	public static eventTypes = yup.string()

	public static eventId = yup.number().optional()
}
