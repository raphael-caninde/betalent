import { Schemas } from '@/helpers'
import * as yup from 'yup'

export default class TeamSchema {
	static create = yup.object({
		name: Schemas.completeName,
		slug: Schemas.text,
	})

	static update = yup.object({
		name: Schemas.completeName,
		slug: Schemas.text,
	})
}
