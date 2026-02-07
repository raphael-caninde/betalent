export interface User {
	name?: string | null | undefined
	role?: string
	userName?: string
	accessToken?: string

	user: {
		bike?: string
		id?: number
		name?: string
		cpf?: string
		email?: string
		instagram?: string
		telephone?: string
		mercadoPagoCustomerId?: string
		mercadoPagoDefaultCardId?: string
		profilePicture?: string
		image?: string | undefined
		rememberMeToken?: string
		createdAt?: string
		updatedAt?: string
		response?: {
			token?: string
			type?: string
		}
	}
}

export interface FrameSizeProp {
	value: number
	desc: string
}
