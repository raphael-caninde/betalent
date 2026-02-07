import { Meta } from './meta.model'

export type ListRanking = Array<{
	currentUser: number
	rank: number
	position: number
	name: string
	photoUrl: string
}>

export interface ListRankingResponse {
	meta: Meta
	data: ListRanking
	mockCategory: Array<{
		id: number
		name: 'string'
		isFree: number
	}>
}

export type ListSimulated = Array<{
	id: number
	categoryId: number
	name: string
	position: number
}>

export interface ListSimulatedResponse {
	meta: Meta
	data: ListSimulated
}

export interface ListRankingResquest {
	id?: number
	page?: number
	limit?: string | number
}

export type SimulateSelectResponse = {
	meta: Meta
	data: Array<{
		id: number
		categoryId: number
		name: string
		position: number
	}>
}
