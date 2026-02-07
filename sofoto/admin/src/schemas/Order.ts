import { Schemas } from '@/helpers'
import * as yup from 'yup'

export default class OrderSchema {
	static create = yup.object({
		email: Schemas.email,
		type: yup.string(),
		products: yup.array(yup.string()),
		eventId: yup.string(),
		name: Schemas.completeName,
		telephone: yup.string(),
		images: yup.array().of(yup.string()),
		value: yup.string().required('O valor é obrigatório'),
	})
}
