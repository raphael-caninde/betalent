interface Image {
	id: number
	previewLink: string
	code: string
	eventId: number
	owner: {
		name: string
		id: number
	}
	takenAt: string
	group: string | null
	tags: {
		id: number
		title: string
		type: string
	}[]
}

interface Meta {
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

interface ImagesResponse {
	response: {
		data: Image[]
		meta: Meta
	}
}
interface ResponseImages {
	data: Image[]
	meta: Meta
}

///////////////////

interface TagSingleImage {
	id: number
	parentId: number | null
	title: string
	type: 'mainType' | 'subType'
	createdAt: string
	updatedAt: string
}

interface Owner {
	id: number
	teamId: number
	name: string
	email: string
	profilePicture: string | null
	rememberMeToken: string | null
	role: 'admin'
	createdAt: string
	updatedAt: string
}

interface SingleImage {
	id: number
	ownerId: number
	eventId: number
	previewLink: string
	group: null
	takenAt: string
	code: string
	createdAt: string
	updatedAt: string
	tags: TagSingleImage[]
	owner: Owner
}

interface ComboImages {
	images: Image[] | null
	totalComboValue: number
}

interface Data {
	image: SingleImage
	imagePrice: number
	comboImages: ComboImages
	packImageIndividualValue: number
	comboShow: boolean
}

export type {
	Image,
	ImagesResponse,
	Meta,
	ResponseImages,
	Data,
	ComboImages,
	SingleImage,
	Owner,
	TagSingleImage,
}
