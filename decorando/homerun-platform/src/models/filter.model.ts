export type FilterProps = {
	discipline: Array<string | number | undefined>
	matter: Array<string | number | undefined>
	submatter: Array<string | number | undefined>
	year: Array<string | number | undefined>
	position: Array<string | number | undefined>
	article: Array<string | number | undefined>
	jury: Array<string | number | undefined>
	institution: Array<string | number | undefined>
}

export type FilterClientResponseType = {
	id: number
	name: string
	createdAt: string
}

export type FolderClientResponseType = {
	id: number
	name: string
	client_id: string
	created_at: string
	updated_at: string
	clientFiltersCount: number
}

export type FolderFiltersResponse = {
	id: number
	name: string
	client_id: string
	created_at: string
	updated_at: string
	clientFilters: Array<{
		id: number
		clientId: string
		name: string
		filterIds: string
		createdAt: string
		updatedAt: string
	}>
	clientFiltersCount?: number
}

export type AllFilterClientResponse = {
	filters: Array<FilterClientResponseType>
}

export type OneFiltterClientResponse = {
	name: string
	filters: FilterProps
}

export type CreateFilterClientResponse = {
	filter: { id: number; name: string }
}

export type CreateFilterClientRequest = {
	name: string
	filters: FilterProps
}

export type CreateFolderFilterClientRequest = {
	name: string
}

export type EditFilterClientRequest = {
	name: string
	id: string | number
}

export type CreateFilterInFolderRequest = {
	clientFilterId: number
	folderId: number
}
