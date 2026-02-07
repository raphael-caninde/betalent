type StepOneComboType = {
	type: 'combo'
	groupId: string
}

type StepOneImageType = {
	type: 'image'
	eventImages: {
		eventId: number
		imagesId: Array<number>
	}
}

interface PaymentStepOneRequest {
	token: string
}

interface PaymentStepOneResponse {
	data: {
		orderId: number
	}
}

interface PaymentStepTwoRequest {
	orderId: number
	paymentMethod: 'pix'
	token: string
}

interface PaymentStepTwoPedingRequest {
	orderId: number
	token: string
}

interface PaymentStepTwoResponse {
	data: {
		qrCode: string
		orderValue: number
		orderDate: string
	}
}

interface PaymentPhysicalStepTwoRequest {
	orderId: number
	paymentMethod: 'pix'
	address: {
		cep: string
		address: string
		neighborhood: string
		number: string
		city: string
		state: string
		complement: string
	}
	cpf: string
}

export type {
	StepOneComboType,
	StepOneImageType,
	PaymentStepOneRequest,
	PaymentStepOneResponse,
	PaymentStepTwoRequest,
	PaymentStepTwoResponse,
	PaymentStepTwoPedingRequest,
	PaymentPhysicalStepTwoRequest,
}
