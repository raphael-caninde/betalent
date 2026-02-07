interface ListAllTags {
	mainTypes: Array<{
		id: number
		title: string
		subTypes: Array<{
			id: number
			title: string
		}>
	}>
	generic: Array<{
		id: number
		title: string
	}>
	color: Array<{
		id: number
		title: string
	}>
}

type ListAllTagsRequest = {
	eventId?: number
}

type ListEventsRequest = {
	teamId: number
}

type ListEvents = Array<{
	id: number
	title: string
}>

type ListOwners = Array<{
	id: number
	name: string
}>

type ListOwnersRequest = {
	eventId: number
}

type ListUsersRequest = {
	teamId: number
}

type ListUsers = Array<{
	id: number
	name: string
}>

export type {
	ListAllTags,
	ListEventsRequest,
	ListAllTagsRequest,
	ListEvents,
	ListOwners,
	ListOwnersRequest,
	ListUsersRequest,
	ListUsers,
}
