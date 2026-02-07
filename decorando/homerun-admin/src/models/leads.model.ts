import { Meta } from './meta.model'

export type LeadList = Array<{
	id: string
	name: string
	email: string
	phone: string
	action: string
	clickDate: string
	classe: string
	mode: string
	latestClassName: string
}>

export interface ListLeadResponse {
	data: LeadList
	meta: Meta
}

export interface ListLeadRequest {
	page: number
	startDate: string
	endDate: string
	orderByName?: 'asc' | 'desc'
}
