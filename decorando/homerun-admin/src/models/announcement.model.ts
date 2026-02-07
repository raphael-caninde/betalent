import { Meta } from './meta.model'

export type AnnouncementList = Array<{
	id: number
	name: string
	type: string
}>

export interface ListAnnouncementResponse {
	data: AnnouncementList
	meta: Meta
}

export type AnnouncementClassList = Array<{
	id: number
	name: string
	type: string
	classId: number
	class: {
		id: number
		name: string
		period: string
		pdf: number
		question: number
		general: number
		collaborative: string
		isPaid: number
		showExpiration: number
		expirationMessage: string
		createdAt: string
		updatedAt: string
	}
}>

export interface ListAnnouncementClassResponse {
	data: AnnouncementClassList
	meta: Meta
}

export interface ListAnnouncementRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowAnnouncementResponse {
	id: number
	name: string
	text: string
	classId: number
	createdAt: string
	updatedAt: string
	type: string
	class: {
		id: number
		name: string
		period: string
		pdf: string
		question: string
		general: string
		collaborative: string
		isPaid: string
		showExpiration: string
		expirationMessage: string
		createdAt: string
		updatedAt: string
	}
}

export interface AddAnnouncementRequest {
	name: string
	type?: string
	text: string
}

export interface UpdateAnnouncementRequest {
	id?: string
	name: string
	type?: string
	text: string
}
