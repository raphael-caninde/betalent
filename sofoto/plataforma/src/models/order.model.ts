import { ProductType } from './cart.model'

type OrderSocket = {
	orderId: number
	status: string
}
interface OrderResponse {
	response: {
		data: []
	}
}

type OrderProductType = {
	productId: number
	orderId: number
	imageId: number
	image?: {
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
	type: 'bought_image' | 'personal_image'
	imageUrl: string
	createdAt: string
	updatedAt: string
	product: ProductType
}

type OrderImageType = {
	id: number
	orderId: number
	imageId: number
	packDiscount: false
	treatedLink: string
	type: string
	image: Array<number>
	value: number
}

type OrderCartType = {
	id: number
	orderId: number
	teamId: number
	clientId: number
	items: {
		image: Array<{
			id: string
			type: 'combo' | 'image'
			value: number
			originalValue: number
			groupId: string
			eventImages: {
				eventId: number
				imagesId: Array<number>
			}
			previewLink: string
		}>
	}
	guestIp: null
	createdAt: string
	updatedAt: string
}
interface OrderShowResponse {
	response: {
		id: number
		clientId: number
		value: number
		status: string
		type: string
		paidAt: string
		paymentMethod: string
		mercadoPagoPaymentId: string
		qrCode: string
		createdAt: string
		updatedAt: string
		orderProducts: Array<OrderProductType>
		orderImages: Array<OrderImageType>
		cart?: OrderCartType
	}
}

interface OrderListRequest {
	token: number
	status: string
	search?: string
}

export type {
	OrderResponse,
	OrderShowResponse,
	OrderProductType,
	OrderImageType,
	OrderCartType,
	OrderListRequest,
	OrderSocket,
}
