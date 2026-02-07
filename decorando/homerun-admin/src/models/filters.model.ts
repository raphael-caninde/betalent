import { Meta } from './meta.model'

export interface ListFiltersResponse {
	years: [
		{
			id: number
			name: string
			typeId: number
			type: {
				id: number
				name: string
			}
		}
	]
	disciplines: [
		{
			id: number
			name: string
		}
	]
	roles: [
		{
			id: number
			name: string
			typeId: number
			type: {
				id: number
				name: string
			}
		}
	]
	juries: [
		{
			id: number
			name: string
			typeId: number
			type: {
				id: number
				name: string
			}
		}
	]
	institutions: [
		{
			id: number
			name: string
			typeId: number
			type: {
				id: number
				name: string
			}
		}
	]
}

export interface ListMatterResponse {
	name: string
	data: [
		{
			id: number
			name: string
			position: string
			disciplineId: string
		}
	]
}

export interface ListSubMatterResponse {
	name: string
	data: [
		{
			id: number
			name: string
			position: string
			matterId: string
		}
	]
}

export interface ListQuestionResponse {
	data: [
		{
			id: number
			title: string
			description: {
				formated: string
				html: string
			}
			explanation: string
			isTrue: number
			isAccepted: number
			isFromClient: number
			reasonRefused: string
			createdAt: string
			updatedAt: string
			subMatters: [
				{
					id: number
					name: string
					position: number
					matterId: number
					createdAt: string
					updatedAt: string
				}
			]
			commentsCount: string
			remindersCount: string
			correctCount: string
			incorrectCount: string
			lastResponse: string
			position: number
		}
	]
	meta: Meta
}

export interface ListAllQuestionResponse {
	data: [
		{
			id: number
			title: string
			description: {
				formated: string
				html: string
			}
			explanation: string
			isTrue: number
			isAccepted: number
			isFromClient: number
			reasonRefused: string
			createdAt: string
			updatedAt: string
		}
	]
	meta: Meta
}

export interface ListClassResponse {
	name: string
	data: [
		{
			id: number
			name: string
		}
	]
}

export interface ListFiltersRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ListMatterRequest {
	disciplineId: string | number
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ListSubMatterRequest {
	matterId: string | number
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ListQuestionRequest {
	disciplineIds?: string | number
	matterIds?: string | number
	submatterIds: string | number
	mockId?: string | number
	yearIds?: string | number
	positionIds?: string | number
	juryIds?: string | number
	institutionIds?: string | number
	// orderByName?: 'asc' | 'desc'
	page?: number
	limit?: string | number
	search?: string
}

export interface ListAllQuestionRequest {
	page?: number
	limit?: number
	search?: string
}

export interface ListClassRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}
