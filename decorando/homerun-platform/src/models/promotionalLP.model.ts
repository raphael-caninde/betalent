export type PromotionalLP = {
	id: number
	promotionalTitle: string
	promotionalSubtitle: string
	promotionalText: string
	promotionalImage: string
	promotionalButtonText: string
	isActive: string
	classId: number
}

export type CreatePromotional = {
	name: string
	email: string
	token: string
}

export interface CreatePromotionalResponse {
	token: string
	courseUrl: string
}
