import { Meta } from './meta.model'

export interface AddPdfRequest {
	pdf: Array<string | Blob>
}

export interface EditPdfRequest {
	pdf: string | Blob
	id: number
}

export interface ShowPdfRequest {
	id: number
}

export interface ShowPdfResponse {
	id: number
	name: string
}

export interface ListPdfRequest {
	search?: string
	page?: number
}

export interface ListPdfResponse {
	data: Array<{
		id: number
		name: string
		files: Array<{
			id: number
			name: string
			libraryId: number
		}>
	}>
	meta: Meta
}

export interface AddPdfResponse {
	pdfsArray: Array<{
		fileName: string
	}>
}
