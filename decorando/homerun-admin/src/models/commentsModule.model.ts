import { Meta } from './meta.model'

export type CommentsModuleList = Array<{
	id: number
	clientId: string
	contentId: number
	text: string
	response: string
	isReaded: number
	isApproved: number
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

export interface ListCommentsModuleResponse {
	data: CommentsModuleList
	meta: Meta
}

export interface ListCommentsModuleRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowCommentsModuleResponse {
	id: number
	client_id: string
	content_id: number
	text: string
	response: string
	is_readed: number
	is_approved: number
	created_at: string
	updated_at: string
}

export interface UpdateCommentsModuleRequest {
	id: number
	answer: string
}

export interface CheckModuleRequest {
	id: number
	isApproved: boolean
}
