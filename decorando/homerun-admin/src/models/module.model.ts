import { Meta } from './meta.model'

export type ModuleList = Array<{
	id: string
	name: string
	isFree: string
	url: string
	createdAt: string
	updatedAt: string
}>

export type ContentsList = Array<{
	id: string
	moduleId: string
	name: string
	description: string
	day: string
	position: string
	expirationDate: string
	createdAt: string
	updatedAt: string
}>

export interface ListModuleResponse {
	data: ModuleList
	meta: Meta
}

export interface ListContentsResponse {
	data: ContentsList
	meta: Meta
}

export interface ListModuleRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ListContentsRequest {
	id: string
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowModuleResponse {
	id: number
	name: string
	isFree: number
	showPercentage: number
	url: string
	createdAt: string
	updatedAt: string
	description: string
	image: string
	categoryId: number
	classes: [
		{
			id: string
			name: string
			period: string
			pdf: string
			question: string
			general: string
			collaborative: null
			isPaid: string
			showExpiration: string
			expirationMessage: null
			createdAt: string
			updatedAt: string
		}
	]
}

export interface ShowContentsResponse {
	id: string
	moduleId: string
	name: string
	description: string
	day: string
	position: string
	expirationDate: string
	createdAt: string
	updatedAt: string
	files: [
		{
			id: number
			file: string
			name: string
			libraryId: number
			created_at: string
			updated_at: string
		}
	]
}

export interface AddModuleRequest {
	name: string
	url: string
	isFree: string
	showPercentage: string
	classIds: number[] | []
	description?: string
	image?: Array<Blob>
	categoryId: string
}

export interface AddContentsRequest {
	moduleId: string | undefined
	name: string
	description: string
	day: string
	expirationDate: string
	fileIds: number[] | []
}

export interface ReorderContentsRequest {
	contentId: number
	newPosition: number
}
export interface UpdateModuleRequest {
	id: string
	name: string
	url: string
	isFree: string
	showPercentage: string
	classIds: number[] | []
	description?: string
	image?: Array<Blob>
	categoryId: string
}

export interface UpdateContentsRequest {
	idContent?: string
	moduleId: string | undefined
	name: string
	description: string
	day: string
	expirationDate: string
	fileIds: number[] | []
}
