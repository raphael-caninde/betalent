import { Meta } from './meta.model'

export type InstitutionList = Array<{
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

export interface ListInstitutionResponse {
	data: InstitutionList
	meta: Meta
}

export interface ListInstitutionRequest {
	page?: number
	limit?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowInstitutionResponse {
	id: number
	name: string
	position: number
	createdAt: string
	updatedAt: string
}

export interface AddInstitutionRequest {
	name: string
}

export interface UpdateInstitutionRequest {
	id: number
	name: string
}
