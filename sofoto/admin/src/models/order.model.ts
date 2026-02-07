import { AddressType } from './client.model'

type ListOrders = WithMeta<
	Array<{
		id: number
		clientId: number
		value: number
		status: 'delivered' | 'paid' | 'refunded' | 'draft'
		transactionId: string
		endToEndId: string
		createdAt: string
		updatedAt: string
		paidAt: string
		readyToDeliver: boolean
		groupImages: Array<{
			code: number
		}>
		images: Array<{
			code: number
		}>
		events: Array<string>
		client: {
			id: number
			name: string
			email: string
			telephone: string
			instagram: string
			profilePicture: string
			mercadoPagoCustomerId: string
			mercadoPagoDefaultCardId: string
			rememberMeToken: string
			createdAt: string
			updatedAt: string
		}
	}>
>

type ShowRequest = WithIdParams

interface MarkAsPaid extends WithIdParams {
	type: string
}

type DispatchedRequest = {
	id: number
	tracking: string
}

type GetImageUrlServiceRequest = {
	orderId: number
	productId: number
	imageName: string
}

type GetImageUrlRequest = {
	orderId: number
	productId: number
}

type ShowOrder = {
	id: number
	clientId: number
	value: number
	status: string
	mercadoPagoPaymentId: string
	endToEndId: string
	createdAt: string
	updatedAt: string
	type: string
	client: {
		id: number
		name: string
		email: string
		telephone: string
		instagram: string
		profilePicture: string
		mercadoPagoCustomerId: string
		mercadoPagoDefaultCardId: string
		rememberMeToken: string
		createdAt: string
		updatedAt: string
		addresses?: AddressType
		cpf?: string
	}
}

type ListImages = Array<{
	id: number
	previewLink: string
	packDiscount: boolean
	takenAt: string
	treatedLink: string
	code: string
}>

type ListProducts = {
	type: string
	trackingLink: string | null
	productsList: Array<{
		orderId: number
		productId: number
		productName: string
		imageUrl: string
		imageDate: string
		imageName: string
		productSize: string
	}>
}

interface Treated {
	orderId: number
	imageId: number
	treatedLink: string
}

interface Delivered {
	id: number
}

interface SignedUploadUrlRequest {
	orderId: number
	imageId: number
	fileName: string
}

interface SignedUploadUrlResponse {
	url: string
}

interface SendImageToServer {
	orderId: number
	imageId: number
	treatedLink: string
}

type IFile = Blob

interface UploadImage {
	orderId: number
	imageId: number
	imageCode: string
	file: IFile
}

interface Create {
	images: Array<string>
	products?: Array<{ productId: string; imageCode: string }>
	type: 'physical' | 'digital' | 'images'
	value: string
	email: string
	name: string
	telephone: string
	eventId: string
	teamId?: number
}

interface VerifyResponse {
	name: string
	telephone: string
}

interface VerifyRequest {
	email: string
}

type CopyImagesResponse = Array<{
	id: number
	code: string
}>

interface CopyImagesRequest {
	orderId: number
}

type ListRequest = {
	page: number
	teamId: number
	status?: string
	search?: string
	paramTeamId?: number
}

type PaymentRequest = {
	qrCode: string
	qrCodeBase64: string
	ticketUrl: string
	orderId: number
	orderValue: number
	orderDate: Date
}

type GetImageUrl = {
	imageUrl: string
}

type CancelOrder = WithIdParams

export type {
	Create,
	ListOrders,
	ShowOrder,
	Delivered,
	ListImages,
	Treated,
	DispatchedRequest,
	ShowRequest,
	SignedUploadUrlResponse,
	SignedUploadUrlRequest,
	SendImageToServer,
	UploadImage,
	VerifyRequest,
	VerifyResponse,
	CopyImagesRequest,
	CopyImagesResponse,
	ListRequest,
	PaymentRequest,
	ListProducts,
	GetImageUrl,
	GetImageUrlRequest,
	GetImageUrlServiceRequest,
	MarkAsPaid,
	CancelOrder,
}
