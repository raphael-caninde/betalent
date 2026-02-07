import { Meta } from './meta.model'

export type YearList = Array<{
	id: number
	name: string
	createdAt: string
	updatedAt: string
}>

export interface ListYearResponse {
	data: YearList
	meta: Meta
}

export interface ListYearRequest {
	page?: number
	limit?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowYearResponse {
	id: number
	name: string
	position: number
	createdAt: string
	updatedAt: string
}

export interface AddYearRequest {
	name: string
}

export interface UpdateYearRequest {
	id: number
	name: string
}
