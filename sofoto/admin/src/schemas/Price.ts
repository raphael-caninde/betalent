import * as yup from 'yup'

export default class PriceSchema {
	static create = yup.object({
		normalPrice: yup.number(),
		thirtyDaysPrice: yup.number(),
		twoImagesPercentage: yup.number(),
		threeImagesPercentage: yup.number(),
		fourImagesPercentage: yup.number(),
		fiveImagesPercentage: yup.number(),
		sixImagesPercentage: yup.number(),
	})
}
