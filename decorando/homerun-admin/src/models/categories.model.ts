import { Meta } from './meta.model'

export type CategoriesList = Array<{
	id: number
	name: string
	image: Array<Blob>
	typeId: number
	createdAt: string
	updatedAt: string
}>

export interface ListCategoriesResponse {
	data: CategoriesList
	meta: Meta
}

export interface ListCategoriesRequest {
	page?: number
	limit?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowCategoriesResponse {
	id: number
	name: string
}

export interface AddCategoriesRequest {
	name: string
	image: Array<Blob>
}

export interface UpdateCategoriesRequest {
	id?: string
	name: string
	image: Array<File>
}
