import { TagModel } from '.'

interface SignedUploadUrlRequest extends WithIdParams {
	fileName: string
}

interface FreeSignedUploadUrlRequest extends WithIdParams {
	fileName: string
	code: string
	takenAt: string
}

interface SignedUploadUrlResponse {
	url: string
}

interface SendImageToServer extends WithIdParams {
	fileName: string
	code: string
	takenAt: string
	tags: TagModel.Default
}

interface SendFreeImageToServer extends WithIdParams {
	fileName: string
	code: string
	takenAt: string
	tags?: Array<string>
	tagsToUpdate?: Array<string>
	status: 'pending' | 'completed_preview'
	ownerId?: number
	withTags?: boolean
}

interface FastSendImageToServer extends WithIdParams {
	fileName: string
	code: string
	takenAt: string
	tags: Array<string>
}

type IFile = Blob & {
	preview: string
	code: string
	takenAt: string
	tags?: Array<string>
}

interface UploadImage extends WithIdParams {
	tags: TagModel.Default
	file: IFile
}

interface FreeUploadImage extends WithIdParams {
	tags?: Array<string>
	code: string
	takenAt: string
	file: IFile
	tagsToUpdate?: Array<string>
	status: 'pending' | 'completed_preview'
	ownerId?: number
	withTags?: boolean
}

interface FastUploadImage extends WithIdParams {
	file: IFile
}

interface PreviewImage {
	id: number
	previewLink: string
	code: string
	group: null | number
	owner: {
		name: string
		id: number
	}
	tags: Array<TagModel.Preview>
	aiTags: string
	confidence: number
}

type ListResponse = WithMeta<Array<PreviewImage>>

interface ListRequest extends WithIdParams {
	page?: number
	tags?: Array<number>
	perPage?: number
	groupFilter?: 'all' | 'withGroups' | 'withoutGroups'
	ownerFilter: number
	noTagsFilter?: boolean
	initialHour?: string
	finalHour?: string
	minConfidence?: number
	maxConfidence?: number
	status?: 'completed_preview' | 'completed_raw'
}

interface EditTags extends WithIdParams, WithImageIdParams {
	tags: TagModel.Default
}

interface VerifyTags {
	tags: Array<string>
}

type Remove = WithIdParams & WithImageIdParams

type RemoveMany = WithIdParams & WithImagesIdsParams

interface AddTags {
	images: Array<number>
	tags: Array<number>
}

export type {
	FastUploadImage,
	SignedUploadUrlRequest,
	FreeSignedUploadUrlRequest,
	FastSendImageToServer,
	SignedUploadUrlResponse,
	SendImageToServer,
	SendFreeImageToServer,
	FreeUploadImage,
	VerifyTags,
	ListResponse,
	ListRequest,
	IFile as File,
	UploadImage,
	PreviewImage,
	EditTags,
	Remove,
	AddTags,
	RemoveMany,
}
