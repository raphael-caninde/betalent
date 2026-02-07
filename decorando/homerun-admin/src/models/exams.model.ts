import { MultiValue } from 'react-select'

import { Meta } from './meta.model'

export type ExamsList = Array<{
	id: string
	categoryId: string
	name: string
	position: string
}>

export interface ListExamsResponse {
	data: ExamsList
	meta: Meta
}

export interface ListExamsRequest {
	id?: string
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowExamsResponse {
	id: number
	name: string
	position: number
	createdAt: string
	updatedAt: string
	classes: [
		{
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
		}
	]
}

export interface AddExamsRequest {
	name: string
	categoryId: number
	classIds: number[]
	classesSelect?: MultiValue<{ value: string | number; label: string }>
}

export interface UpdateExamsRequest {
	id?: string
	name: string
	categoryId: string
	classIds: number[] | []
}
