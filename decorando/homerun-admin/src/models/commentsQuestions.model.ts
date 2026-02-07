import { Meta } from './meta.model'

export type CommentsQuestionsList = Array<{
	id: number
	questionId: number
	clientId: string
	text: string
	isReaded: number
	isAccepted: number
	answer: null
	app_version: string
	os_version: string
	createdAt: string
	updatedAt: string
	question: {
		title: string
		id: number
	}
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
}>

export interface ListCommentsQuestionsResponse {
	data: CommentsQuestionsList
	meta: Meta
}

export interface ListCommentsQuestionsRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowCommentsQuestionsResponse {
	id: number
	question_id: number
	client_id: string
	text: string
	is_readed: number
	is_accepted: number
	answer: null
	app_version: string
	os_version: string
	created_at: string
	updated_at: string
}

export interface UpdateCommentsQuestionsRequest {
	id: number
	name: string
}

export interface CheckQuestionsRequest {
	id: number
	isAccepted: boolean
}
