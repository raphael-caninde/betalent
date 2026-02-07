import { Meta } from './meta.model'

export interface ListSubMatters {
	id: number
	name: string
	matterId: number
	questionCount: number
}

export interface ListMatters {
	id: number
	name: string
	disciplineId: number
	submatters: Array<ListSubMatters>
	questionCount: number
}

export type ListDiscipline = Array<{
	id: number
	name: string
	matters: Array<ListMatters>
	questionCount: number
}>

export interface ListDisciplineResponse {
	meta: Meta
	data: ListDiscipline
}

export interface ListDisciplineResquest {
	page?: number
	limit?: number
	search?: string
}
