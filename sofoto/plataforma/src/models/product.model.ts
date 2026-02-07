interface ProdutType {
	id: number
	name: string
	slug: string
	price: string
	daysToDeliver: number
	size: string
	type: string
	subTypeId: number
	createdAt: string
	updatedAt: string

	subType?: {
		id: number
		name: string
		createdAt: string
		updatedAt: string
	}
}

interface AllProdutsResponse {
	response: {
		data: Array<ProdutType>

		meta: {
			total: number
			perPage: number
			currentPage: number
			lastPage: number
			firstPage: number
			firstPageUrl: string
			lastPageUrl: string
			nextPageUrl: string
			previousPageUrl: string
		}
	}
}

interface ProductsSellResponse {
	response: Array<ProdutType>
}

interface ProductSizesProps {
	id: number
	name: string
	slug: string
	price: string
	daysToDeliver: number
	size: string
	type: string
	subTypeId: number
	createdAt: string
	updatedAt: string
}

interface OrderImageType {
	imageId: number
	preview: string
}

interface ShowProdutType {
	product: ProdutType
	orderImages: Array<OrderImageType>
	productSizes: Array<ProductSizesProps>
}

interface ShowProdutResponse {
	response: ShowProdutType
}

interface sendImageUploadRequest extends FormData {
	image?: File
}

interface sendImageUploadResponse {
	response: {
		image: string
	}
}

export type {
	AllProdutsResponse,
	ShowProdutResponse,
	ProdutType,
	OrderImageType,
	ProductsSellResponse,
	ProductSizesProps,
	ShowProdutType,
	sendImageUploadRequest,
	sendImageUploadResponse,
}
