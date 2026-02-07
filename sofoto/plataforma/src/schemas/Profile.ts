import * as yup from 'yup'

export default class ProfileSchema {
	static profile = yup.object({
		name: yup.string().required(),
		email: yup.string().email().required(),
		cpf: yup.string().required(),
		telephone: yup.string().required(),
		instagram: yup.string().notRequired(),
	})

	static address = yup.object({
		cep: yup.string().required(),
		address: yup.string().required(),
		state: yup.string().required(),
		city: yup.string().required(),
		neighborhood: yup.string().required(),
		number: yup.string().required(),
		isChargeAddress: yup.boolean().notRequired(),
	})
}
