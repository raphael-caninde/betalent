interface SingInRequest {
	email: string
	password: string
}

interface SingInResponse {
	token: string
	type: string
}

interface SingInTokenRequest {
	email: string
	token: string
}

interface SignUpRequest {
	name: string
	telephone: string
	instagram: string
	email: string
	emailConfirmation: string
	password: string
	passwordConfirmation: string
}

interface SignUpResponse {
	name: string
	telephone: string
	email: string
	password: string
	passwordConfirmation: string
}

interface AuthResponse {
	user: {
		bike: string | null
		id: number
		name: string
		cpf: string | null
		email: string
		instagram: string | null
		telephone: string
		mercadoPagoCustomerId: string | null
		mercadoPagoDefaultCardId: string | null
		profilePicture: string | null
		image?: string | null | undefined
		rememberMeToken: string | null
		createdAt: string
		updatedAt: string
		response: {
			token: string
			type: string
		}
	}
}

interface ForgotPayload {
	email: string
	password: string
	passwordConfirmation: string
	token: string
}

interface GetTokenPayload {
	email: string
}

interface ProfileResponse {
	id: number
	name: string
	email: string
	telephone?: string
	instagram?: string
	cpf?: string
	bike?: string
	profilePicture?: string
	mercadoPagoCustomerId?: string
	mercadoPagoDefaultCardId?: string
	rememberMeToken?: string
	createdAt: string
	updatedAt: string
}

export type {
	ForgotPayload,
	SingInRequest,
	SingInResponse,
	SignUpRequest,
	SignUpResponse,
	AuthResponse,
	ProfileResponse,
  GetTokenPayload,
  SingInTokenRequest,
}
