import * as yup from 'yup'

export const addStudentSchema = yup.object({
	class: yup
		.array()
		.test((value) => {
			if (!value) {
				return false
			}

			return value.length > 0
		})
		.required(),
	name: yup.string().required(),
	email: yup.string().required(),
	cpf: yup.string().required(),
	cep: yup.string().required(),
	address: yup.string().required(),
	number: yup.string().required(),
	district: yup.string().required(),
	city: yup.string().required(),
	state: yup.string().required(),
	password: yup.string().required(),
})
