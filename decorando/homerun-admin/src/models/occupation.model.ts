import { Meta } from './meta.model'

export type OccupationList = Array<{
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

export interface ListOccupationResponse {
	data: OccupationList
	meta: Meta
}

export interface ListOccupationRequest {
	page?: number
	limit?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowOccupationResponse {
	id: number
	name: string
	position: number
	createdAt: string
	updatedAt: string
}

export interface AddOccupationRequest {
	name: string
}

export interface UpdateOccupationRequest {
	id: number
	name: string
}
