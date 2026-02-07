import { Meta } from './meta.model'

export type ClassesList = Array<{
	id: number
	name: string
	typeId: number
	createdAt: string
	updatedAt: string
	type: {
		id: string
		name: string
	}
}>

export interface ListClassesResponse {
	data: ClassesList
	meta: Meta
}

export interface ListClassesRequest {
	page?: number
	limit?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowClassesResponse {
	id: number
	name: string
	period: string
	pdf: number
	question: number
	general: number
	collaborative: null
	isPaid: number
	imageUrl: string
	description: string
	showExpiration: number
	expirationMessage: null
	createdAt: string
	updatedAt: string
	codes: [
		{
			id: number
			class_id: number
			code: string
			type: 'ANNUAL' | 'MONTHLY' | 'SEMIANNUAL' | 'WEEKLY'
			created_at: string
			updated_at: string
		}
	]
}

export interface AddClassesRequest {
	name: string
	period: string
	pdf: boolean
	question: boolean
	general: boolean
	isPaid: boolean
	imageUrl: Array<Blob>
	description: string
	showExpiration: boolean
	codes: Array<{ code: string; type: string }>
	clientsCsv: Array<Blob>
}

export interface UpdateClassesRequest {
	id?: string
	name: string
	period: string
	pdf: boolean
	question: boolean
	general: boolean
	isPaid: boolean
	imageUrl: Array<File>
	description: string
	showExpiration: boolean
	codes: Array<{ code: string; type: string }>
	clientsCsv: Array<File>
}
