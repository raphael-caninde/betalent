export interface UserTokenRequest {
	email: string
}

export interface UserTokenResponse {
	email: string
	id: string
	token: string
}

export interface UserTokenError {
	data?: {
		message?: string
	}
	status?: number
}
