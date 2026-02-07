import { Meta } from './meta.model'

export type ErrorsQuestionsList = Array<{
	id: number
	questionId: number
	clientId: string
	text: string
	isReaded: number
	type: string
	isCorrected: number
	answer: null
	appVersion: string
	osVersion: string
	createdAt: string
	updatedAt: string
	client: {
		cpfCnpj: string
		phone: null
		whatsapp: null
		imageUrl: string
		id: string
		name: string
		email: string
		createdAt: string
		updatedAt: string
	}
	question: {
		title: string
		id: number
	}
}>

export interface ListErrorsQuestionsResponse {
	data: ErrorsQuestionsList
	meta: Meta
}

export interface ListErrorsQuestionsRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowErrorsQuestionsResponse {
	id: number
	question_id: number
	client_id: string
	text: string
	is_readed: number
	is_corrected: number
	answer: string
	app_version: string
	os_version: string
	created_at: string
	updated_at: string
}

export interface UpdateErrorsQuestionsRequest {
	id: number
	answer: string
}

export interface CheckQuestionsRequest {
	id: number
	isCorrected: boolean
}
