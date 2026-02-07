export interface ListDashboardResponse {
	clientsTotal: number
	clientsTotalPerMonth: Array<{ date: string; total: number }>
	activePaidClientsTotal: number
	questionsTotal: number
	yearInterval: Array<{ option: string; value: string }>
	classesTotal: number
	lastClients: [
		{
			cpfCnpj: string
			phone: string
			whatsapp: string
			imageUrl: string
			id: string
			name: string
			email: string
			createdAt: string
			updatedAt: string
		}
	]
	mostSoldClasses: [
		{
			id: number
			name: string
			total: number
		}
	]
}

export interface ListDashboardRequest {
	year?: number | string
	month?: number | string
}
