type ProductType = {
	id: number
	name: string
	slug: string
	price: string
	daysToDeliver: null
	size: string
	type: null
	subTypeId: number
	createdAt: string
	updatedAt: string
}

type PhysicalProductProp = {
	id: string
	productId: number
	productImage: number
	productManualImage?: string
	product: ProductType
	formattedImage: [
		{
			id: number
			ownerId: number
			eventId: number
			previewLink: string
			group: string
			takenAt: string
			code: string
			createdAt: string
			updatedAt: string
		}
	]
}

type ImageProductProp = {
	id: string
	type: 'combo' | 'image'
	groupId: string
	preview: string
	value: number
  originalValue: number
	eventImages: {
		eventId: number
		imagesId: Array<number>
	}
}

interface CartItemsResponse {
	response: {
		id: number
		clientId: number
		items: {
			image: Array<ImageProductProp>
			digital: []
			physical: Array<PhysicalProductProp>
		}
		guestIp: string
		createdAt: string
		updatedAt: string
	}
}

interface InsertItemCartRequest {
	action: 'insert'
	item: {
		productId?: string | number
		productImageId?: string | number
		productManualImage?: string
	}
	itemType: 'physical'
	clientId: string
	token: string
}

interface InsertImageItemCartRequest {
	action: 'insert'
	teamSlug: string
	item: {
		type: 'combo' | 'image'
		eventImages: {
			eventId: number
			imagesId: Array<number>
		}
		groupId: string | null
	}
	itemType: 'image'
	clientId: string
	token: string
	overwrite?: boolean
}

interface DeleteItemCartRequest {
	action: 'delete'
	item: { id: string }
	itemType: 'physical' | 'image'
	clientId: string
	token: string
}

export type {
	CartItemsResponse,
	InsertItemCartRequest,
	InsertImageItemCartRequest,
	DeleteItemCartRequest,
	PhysicalProductProp,
	ImageProductProp,
	ProductType,
}
