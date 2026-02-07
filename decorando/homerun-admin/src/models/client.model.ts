import { MultiValue } from 'react-select'

import { Meta } from './meta.model'

export type Address = {
	cep?: string
	city?: string
	district?: string
	number?: string
	street?: string
	uf?: string
}

export type ClientList = Array<{
	id: string
	cpfCnpj?: string
	phone?: string
	whatsapp?: string
	imageUrl?: string
	name: string
	email: string
	createdAt: string
	updatedAt: string
	meta: {
		isActive: number
	}
}>

export type ClassClientList = Array<{
	id: string
	name: string
	period: string
	pdf: string
	question: string
	general: string
	collaborative: string
	isPaid: string
	showExpiration: string
	expirationMessage: string
	createdAt: string
	updatedAt: string
}>

export interface ListClientResponse {
	data: ClientList
	meta: Meta
}

export interface ListClassClientResponse {
	data: ClassClientList
	meta: Meta
}

export type ClientActiveList = Array<{
	client_id: string
	created_at: string
	updated_at: string
	client: {
		id: number
		cpfCnpj?: string
		phone?: string
		whatsapp?: string
		imageUrl?: string
		name: string
		email: string
		createdAt: string
		updatedAt: string
	}
}>

export interface ListClientActiveResponse {
	data: ClientActiveList
	meta: Meta
}

export interface ListClientRequest {
	page: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ListClassClientRequest {
	id?: string
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowClientResponse {
	cpfCnpj: string
	phone: string
	whatsapp: string
	imageUrl: string
	id: string
	name: string
	email: string
	migrated: boolean
	createdAt: string
	updatedAt: string
	address: {
		street: string
		number: string
		district: string
		cep: string
		city: string
		uf: string
	}
	clientClasses: [
		{
			id: string
			client_id: string
			class_id: string
			is_canceled: number
			cancellation_reason: string
			is_refunded: number
			expiration_date: string
			created_at: string
			updated_at: string
			code?: {
				class_id: number
				code: string
				created_at: string
				updated_at: string
				id: number
				type: string
			}
			class: {
				id: string
				name: string
				period: string
				pdf: number
				question: number
				general: number
				collaborative: string
				isPaid: number
				showExpiration: number
				expirationMessage: string
				createdAt: string
				updatedAt: string
			}
		}
	]
}

export interface AddClientRequest {
	name: string
	email: string
	password: string
	cpfCnpj: string
	phone: string
	whatsapp: string
	image: string | Blob
	cep: string
	number: string
	district: string
	city: string
	address: string
	state: string
	classes: string[]
	classesSelect?: MultiValue<{ value: string | number; label: string }>
}

export interface AddClassClientRequest {
	id?: string
	name?: string
	email?: string
	classes: number[] | []
}

export interface GiveAccessClientRequest {
	id: string
}

export interface UpdateClientRequest {
	id: number
	name: string
	email: string
	password: string
	cpfCnpj: string
	phone: string
	whatsapp: string
	image: string | Blob
	cep: string
	number: string
	district: string
	city: string
	address: string
	state: string
}

export interface UpdateClassClientRequest {
	id?: number
	clientId?: string
	expirationDate?: string
	isRefunded?: boolean
	registerDate?: string
}
