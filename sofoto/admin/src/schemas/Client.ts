import { Schemas } from '@/helpers'
import * as yup from 'yup'

export default class ClientSchema {
	static update = yup.object({
		name: Schemas.completeName,
		telephone: Schemas.phone,
		email: Schemas.email,
	})
}
