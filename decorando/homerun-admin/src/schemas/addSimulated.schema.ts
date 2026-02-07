import * as yup from 'yup'

export const addSimulatedSchema = yup.object({
	name: yup.string().required(),
})
