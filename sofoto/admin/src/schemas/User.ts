import { Schemas } from '@/helpers'
import * as yup from 'yup'

export default class UserSchema {
	static create = yup.object({
		name: Schemas.completeName,
		email: Schemas.email,
		password: Schemas.password,
		passwordConfirmation: Schemas.passwordConfirmation,
	})

	static update = yup.object({
		name: Schemas.completeName,
		email: Schemas.email,
		role: Schemas.text,
		camera: yup.string().optional(),
	})

	static updateInfos = yup.object({
		accessToken: Schemas.text,
		name: Schemas.text,
	})
}
