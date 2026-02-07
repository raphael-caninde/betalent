interface SubType {
	id: number
	title: string
}

interface MainType {
	id: number
	title: string
	subTypes: SubType[]
}

interface GenericType {
	id: number
	title: string
}

interface Tags {
	mainTypes: MainType[]
	generic: GenericType[]
}

interface ResponseTags {
	response: {
		mainTypes: MainType[]
		generic: GenericType[]
	}
}

export type { ResponseTags, Tags, GenericType, MainType, SubType }
