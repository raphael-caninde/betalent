type PriceType = {
	id: number
	normalPrice: number
	thirtyDaysPrice: number
	sixtyDaysPrice: number
	twoImagesPercentage: number
	threeImagesPercentage: number
	fourImagesPercentage: number
	sixImagesPercentage: number
	fiveImagesPercentage: number
	teamId?: number
	createdAt?: string
	updatedAt?: string
}

type PriceList = Array<PriceType>

interface PriceCreate {
	normalPrice: number
	thirtyDaysPrice: number
	sixtyDaysPrice: number
	twoImagesPercentage: number
	threeImagesPercentage: number
	fourImagesPercentage: number
	sixImagesPercentage: number
	fiveImagesPercentage: number
	teamId: number
}

export type { PriceList, PriceCreate, PriceType }
