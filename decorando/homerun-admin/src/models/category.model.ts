import { Meta } from './meta.model'

export type CategoryList = Array<{
	id: string
	name: string
	isFree: string
}>

export interface ListCategoryResponse {
	data: CategoryList
	meta: Meta
}

export interface ListCategoryRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowCategoryResponse {
	id: number
	name: string
	isFree: number
}

export interface AddCategoryRequest {
	name: string
	isFree: boolean
}

export interface UpdateCategoryRequest {
	id: number
	name: string
	isFree: boolean
}
