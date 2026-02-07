type HistoryObject = {
	correct: number
	date: string
	total: number
}

export interface DashBoardResponse {
	answered: number
	correct: number
	errors: number
	totalAnswered: number
	history: Array<HistoryObject>
	lastMockResolutions: Array<{
		points: number
		conclusion_time: string
		created_at: string
		mock_id: number
		mockExam: {
			id: number
			categoryId: number
			name: string
			position: number
			category: {
				id: number
				name: string
				isFree: number
			}
		}
	}>
}

export interface DashboardFilteredRequest {
	disciplineIds: string
	matterIds: string
	submatterIds: string
	yearIds: string
	positionIds: string
	juryIds: string
	institutionIds: string
	dateInterval: string
	articleIds?: string
}

export interface MeResponse {
	cpfCnpj: string | null
	phone: string | ''
	whatsapp: string | ''
	imageUrl: string
	birthdate: string
	id: string
	name: string
	email: string
	createdAt: string
	updatedAt: string
	address?: {
		street: string | null
		number: string | null
		district: string | null
		cep: string | null
		city: string | null
		uf: string | null
	}
	classes: []
	isPremium: boolean
	is_paid: boolean
}

export interface MeResquest {
	name: string
	birthdate: string
	whatsapp: string
	phone: string
	cep: string
	street: string
	number: string
	district: string
	city: string
	uf: string
}

export interface PopupConfig {
	onOpen?: boolean
	onClose?: boolean
	delay?: number
}

export interface PopupData extends PopupConfig {
	id: number
	mobilePicture: string
	desktopPicture: string
	link: string
}
