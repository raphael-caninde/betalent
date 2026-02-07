interface TeamsResponse {
	formattedTeams: Array<{
		instagram: string
		name: string
		slug: string
		logoUrl: string
		teamAddress: string | null
		physicalProduct: boolean
		bannerUrl: string
		mainPhotographer: string
	}>
	meta: {
		total: number
		perPage: number
		currentPage: number
		lastPage: number
		firstPage: number
		firstPageUrl: string
		lastPageUrl: string
		nextPageUrl: string
		previousPageUrl: string
	}
}

interface TeamLogoResponse {
	logo: string
	banner: string
	name: string
	instagram: string | null
}

export type { TeamsResponse, TeamLogoResponse }
