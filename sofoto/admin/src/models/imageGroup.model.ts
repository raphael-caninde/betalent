interface Mount extends WithEventIdParams, Partial<WithGroupIdParams> {
	images: Array<number>
}

interface Unmount extends WithImageIdParams, WithEventIdParams {
	all: boolean
}

interface Append extends WithEventIdParams, WithGroupIdParams {
	images: Array<number>
}

interface List {
	eventId: number | string
	tag: string | number | Array<string | number>
	page: number
}
type ListResponse = WithMeta<
	Array<{
		groupId: number
		group: string
		images: Array<string>
		imagesId: Array<number>
		eventId: number
		divergentTag: boolean
	}>
>

type ImageGroupTag = {
	group: string
}

type ImageGroupTagResponse = {
	mainTags: {
		id: number
		title: string
		type: string
	}
	subTags: {
		id: number
		title: string
		type: string
	}
	generics: Array<{
		id: number
		title: string
		type: string
	}>
}
export type {
	Mount,
	Unmount,
	Append,
	List,
	ListResponse,
	ImageGroupTag,
	ImageGroupTagResponse,
}
