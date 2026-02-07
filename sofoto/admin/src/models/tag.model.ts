type List = WithMeta<
	Array<{
		id: number
		title: string
		type: 'mainType' | 'subType' | 'generic'
		teamName: string
		teamId: string
		parent: {
			id: number
			title: string
		} | null
		uploads: number
	}>
>

type Create =
	| {
			parentId: undefined
			title: string
			teamId: string
			type: 'mainType' | 'generic'
	  }
	| {
			parentId: number
			title: string
			teamId: string
			type: 'subType'
	  }

type Delete = WithIdParams & WithTeamIdParams

interface Default {
	mainType: number
	subType?: number
	generic: Array<number>
}

interface Preview {
	id: number
	title: string
	type: 'mainType' | 'subType' | 'generic'
}

interface ListRequest {
	page?: number
	teamId?: number
}

export type { List, ListRequest, Create, Delete, Default, Preview }
