import * as yup from 'yup'

export default class ProductSchema {
	static update = yup.object({
		price: yup.number(),
		daysToDeliver: yup.number(),
	})
}
