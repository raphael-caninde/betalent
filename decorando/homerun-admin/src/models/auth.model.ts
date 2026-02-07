export interface LoginRequest {
	email: string
	password: string
}

export interface LoginResponse {
	token: string | undefined
}

export type UserRoles = 'Admin' | 'Content Creator' | 'Question Creator'

export interface ProfileResponse {
	id: string
	name: string
	email: string
	imageUrl: string
	roles: Array<{ id: number; name: UserRoles; createdAt: string }>
	createdAt: string
	updatedAt: string
}
