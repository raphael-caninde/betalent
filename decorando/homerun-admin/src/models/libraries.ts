import { Meta } from './meta.model'

export type LibrariesList = Array<{
	id: number
	name: string
	createdAt: string
	updatedAt: string
}>

export interface ListLibrariesResponse {
	data: LibrariesList
	meta: Meta
}

export interface ListLibrariesRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowLibrariesResponse {
	id: number
	name: string
	createdAt: string
	updatedAt: string
	files: Array<{
		id: string
		library_id: string
		name: string
		file: string
		created_at: string
		updated_at: string
	}>
}

export interface AddLibrariesRequest {
	name: string
	pdfFiles: {
		name: string
		file: string
		deleted: boolean
	}[]
}

export interface UpdateLibrariesRequest {
	id: number
	name?: string
	pdfFiles?: {
		name?: string
		file?: string
		deleted?: boolean
	}[]
}
