interface List {
	vertical: {
		link: string
		codeX: number
		codeY: number
		dateX: number
		dateY: number
	}
	horizontal: {
		link: string
		codeX: number
		codeY: number
		dateX: number
		dateY: number
	}
}

interface ListWaterMarkRequest {
	teamId: number
}

interface SendWaterMarkBodyRequest {
	orientation: string
	codeX: number
	codeY: number
	dateX: number
	dateY: number
	image: Blob
}

interface SendWaterMarkRequest {
	teamId: number
	body: FormData
}

interface SignedUploadUrlRequest extends WithIdParams {
	orientation: 'vertical' | 'horizontal'
}

interface SignedUploadUrlResponse {
	url: string
}

interface Create {
	orientation: 'vertical' | 'horizontal'
	codeX: number
	codeY: number
	dateX: number
	dateY: number
}

export type {
	List,
	ListWaterMarkRequest,
	Create,
	SendWaterMarkRequest,
	SendWaterMarkBodyRequest,
	SignedUploadUrlRequest,
	SignedUploadUrlResponse,
}
