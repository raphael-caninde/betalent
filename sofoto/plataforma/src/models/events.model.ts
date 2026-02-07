interface Event {
	slug: string
	eventAddress: string
	eventEnd: string
	eventStart: string
	teamId: number
	title: string
	occurredAt: string
	eventId: number
	bannerUrl: string
	isPublished: number
}

interface EventState {
	formattedEvents: Event[]
	meta: {
		total: number
		perPage: number
		currentPage: number
		lastPage: number
		firstPage: number
		firstPageUrl: string
		lastPageUrl: string
		nextPageUrl: string | null
		previousPageUrl: string | null
	}
}

interface EventsResponse {
	formattedEvents: Event[]
	meta: {
		total: number
		perPage: number
		currentPage: number
		lastPage: number
		firstPage: number
		firstPageUrl: string
		lastPageUrl: string
		nextPageUrl: string | null
		previousPageUrl: string | null
	}
}

interface AllEventsResponse {
	team: string
	page: number
	date?: string
	search?: string
}

export type { Event, EventsResponse, EventState, AllEventsResponse }
