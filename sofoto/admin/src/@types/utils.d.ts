export {
	Option,
	WithMeta,
	WithIdParams,
	WithClientIdParams,
	WithEventIdParams,
	WithImageIdParams,
	WithOrderIdParams,
	WithTeamIdParams,
	WithGroupIdParams,
}

declare global {
	interface Option<T> {
		label: string
		value: T
	}

	interface WithMeta<T> {
		data: T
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

	interface WithIdParams {
		id: number
	}

	interface WithTeamIdParams {
		teamId: number
	}

	interface WithClientIdParams {
		clientId: number
	}

	interface WithEventIdParams {
		eventId: number
	}

	interface WithGroupIdParams {
		groupId: number
	}

	interface WithImageIdParams {
		imageId: number
	}

	interface WithImagesIdsParams {
		imagesIds?: Array<number>
	}

	interface WithOrderIdParams {
		orderId: number
	}

	interface WithTeamIdParams {
		teamId: number
	}
}
