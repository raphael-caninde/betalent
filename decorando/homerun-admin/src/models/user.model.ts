import { MultiValue } from 'react-select'

import { Meta } from './meta.model'

export interface RolesResponse {
	id: string
	name: string
}

export type UserList = Array<{
	id: string
	name: string
	email: string
	imageUrl: null
	createdAt: string
	updatedAt: string
	roles: Array<RolesResponse>
}>

export interface ListUserResponse {
	data: UserList
	meta: Meta
}

export interface ListUserRequest {
	page: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowUserResponse {
	id: string
	name: string
	email: string
	password: string
	imageUrl?: string
	roles: Array<{ id: string; name: string }>
	createdAt: string
	updatedAt: string
}

export interface AddUserRequest {
	name: string
	email: string
	image: string | Blob
	password: string
	roles: string[]
	rolesSelect?: MultiValue<{ value: string | number; label: string }>
}

export interface UpdateUserRequest {
	id: number
	name: string
	email: string
	image: string | Blob
	password: string
	roles: string[]
	rolesSelect?: MultiValue<{ value: string | number; label: string }>
}
