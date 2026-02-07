import { Meta } from './meta.model'

export type ErrorsModuleList = Array<{
	id: number
	clientId: string
	contentId: number
	text: string
	response: null
	isReaded: null
	isCorrected: null
	createdAt: string
	updatedAt: string
	client: {
		cpfCnpj: string
		phone: string
		whatsapp: string
		imageUrl: string
		id: string
		name: string
		email: string
		createdAt: string
		updatedAt: string
	}
	content: {
		id: number
		moduleId: number
		name: string
		description: string
		day: number
		position: number
		module: {
			id: number
			name: string
		}
	}
}>

export interface ListErrorsModuleResponse {
	data: ErrorsModuleList
	meta: Meta
}

export interface ListErrorsModuleRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowErrorsModuleResponse {
	id: string
	client_id: string
	content_id: number
	text: string
	response: string
	is_readed: number
	is_corrected: number
	created_at: string
	updated_at: string
	client: {
		cpfCnpj: string
		phone: string
		whatsapp: string
		imageUrl: string
		id: string
		name: string
		email: string
		createdAt: string
		updatedAt: string
	}
	content: {
		id: string
		moduleId: string
		name: string
		description: string
		day: string
		position: string
		expirationDate: string
		createdAt: string
		updatedAt: string
	}
}

export interface UpdateErrorsModuleRequest {
	id: number
	answer: string
}

export interface CheckModuleRequest {
	id: number
	isCorrected: boolean
}
