import { Meta } from './meta.model'

export type BancaList = Array<{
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

export interface ListBancaResponse {
	data: BancaList
	meta: Meta
}

export interface ListBancaRequest {
	page?: number
	limit?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowBancaResponse {
	id: number
	name: string
	position: number
	createdAt: string
	updatedAt: string
}

export interface AddBancaRequest {
	name: string
}

export interface UpdateBancaRequest {
	id: number
	name: string
}
