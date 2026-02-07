import { Schemas } from '@/helpers'
import * as yup from 'yup'

export default class AuthSchema {
	static login = yup.object({
		email: Schemas.email,
		password: Schemas.password,
	})
}
