import type { Meta } from './meta.model'

export type PopupsList = Array<{
	id: string
	classId: string
	accessTime: string
	mobilePicture: string
	desktopPicture: string
	link: string
	createdAt: string
	startAt: string
	endAt: string
	updatedAt: string
	class: {
		id: string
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
}>

export interface ListPopupsResponse {
	data: PopupsList
	meta: Meta
}

export interface ListPopupsRequest {
	page: number
	search?: string
	orderByName?: 'asc' | 'desc'
}

export interface ShowPopupsResponse {
	id: string
	classId: string
	accessTime: number
	mobilePicture: string
	desktopPicture: string
	forPaidClasses: number
	link: string
	createdAt: string
	updatedAt: string
	endAt: string
	startAt: string
	delay: string
	onOpen: number
	onClose: number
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

export interface AddPopupsRequest {
	mobilePicture: Array<Blob>
	desktopPicture: Array<Blob>
	accessTime: number | string
	link: string
	classId?: number
	forPaidClasses: boolean
	endAt: string
	startAt: string
	delay: string
	onOpen: boolean
	onClose: boolean
}

export interface UpdatePopupsRequest {
	id?: string
	mobilePicture?: Array<Blob> | string
	desktopPicture?: Array<Blob> | string
	accessTime: number
	link: string
	classId?: number
	forPaidClasses: boolean
	endAt: string
	startAt: string
	delay: string
	onOpen: boolean
	onClose: boolean
}
