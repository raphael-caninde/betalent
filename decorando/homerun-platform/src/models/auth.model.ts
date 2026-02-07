export interface LoginRequest {
	email: string
	password: string
}

export interface LoginResponse {
	token: string
}

export interface signUpRequest {
	name: string
	password: string
	email: string
	phone: string
}

export interface signUpResponse {
	token: string
}

export interface recoveryRequest {
	email: string
}

export interface recoveryResponse {
	token: string
}

export interface changePasswordRequest {
	password: string
	code: string
	email: string
}

export interface changePasswordResponse {
	token: string
}

export interface migrationVideoRequest {
	token: string
}
