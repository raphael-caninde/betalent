import { Meta } from './meta.model'

export type PromotionalLP = {
	id: number
	promotionalTitle: string
	promotionalSubtitle: string
	promotionalText: string
	promotionalImage: string
	promotionalButtonText: string
	promotionalRdstationTag: string
	isActive: string
	classId: number
	class: {
		name: string
	}
}

export type AddPromotionalLP = {
	promotionalTitle: string
	promotionalSubtitle: string
	promotionalText: string
	promotionalImage: Array<Blob>
	promotionalButtonText: string
	promotionalRdStationTag: string
	classId: number
}

export type EditPromotionalLP = {
	promotionalTitle: string
	promotionalSubtitle: string
	promotionalText: string
	promotionalImage: Array<Blob>
	promotionalButtonText: string
	promotionalRdStationTag: string
	classId: number
	id: number
}

export interface ListResponse {
	data: Array<PromotionalLP>
	meta: Meta
}

export interface ListRequest {
	page: number
	search?: string
}
