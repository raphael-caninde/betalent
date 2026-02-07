type List = Array<{
	id: number
	title: string
	start: string
	end: string
	startFormatted: string
	type: 'primary' | 'secondary'
}>

type ListRequest = {
	team?: number
	notPublished?: boolean
}

type ShowRequest = WithIdParams

interface ShowResponse {
	title: string
	occurredAt: string
	uploads: number
	type: 'primary' | 'secondary'
	teamId: number
	eventId: number
	isPublished: boolean
	slug: string
	eventEnd: string
	bannerUrl: string
	eventStart: string
	eventAddress: string
}

interface Create {
	title: string
	occurredAt: string
	eventBanner?: File
	eventAddress: string
	eventStart: string
	eventEnd: string
	teamId?: string
	type: string
	eventId?: number
}

interface CreateRequest extends FormData {
	title: string
	occurredAt: string
	eventBanner?: File
	eventAddress: string
	eventStart: string
	eventEnd: string
	teamId?: string
	type: string
	eventId?: number
}

type Delete = WithIdParams

interface Update extends WithIdParams {
	body: {
		title: string
		occurredAt: string
		eventBanner?: File
		eventAddress?: string
		eventStart?: string
		eventEnd?: string
		type: string
		eventId?: number
	}
}

interface PublishRequest extends WithIdParams {
	isPublished: boolean
}

type RemoveCacheRequest = WithIdParams

interface AutoGrouperRequest extends WithIdParams {
	tags: Array<number>
	startTime: string
	endTime: string
	groupSize: number
	userId: number
}

export type {
	Create,
	CreateRequest,
	Delete,
	List,
	ShowRequest,
	ShowResponse,
	Update,
	PublishRequest,
	RemoveCacheRequest,
	ListRequest,
	AutoGrouperRequest,
}
