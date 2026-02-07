import { Meta } from './meta.model'

export type StatusMigrationsList = Array<{
	clientId: string
	status: string
	exception?: string
	startedAt: string
	finishedAt: string
	client: {
		cpfCnpj: string
		phone: string
		whatsapp: string
		imageUrl: string
		id: string
		name: string
		email: string
		birthdate: string
		createdAt: string
		updatedAt: string
	}
}>

export interface ListStatusMigrationsResponse {
	data: StatusMigrationsList
	meta: Meta
}

export interface ListStatusMigrationsRequest {
	page?: number
	search?: string
	orderByName?: 'asc' | 'desc'
}
