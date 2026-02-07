import { UserRoles } from './auth.model'

interface ListRequest {
	page?: number
	search?: string
	perPage?: string
}

type List = WithMeta<
	Array<{
		id: number
		name: string
		email: string
		isActive: boolean
		role: 'admin' | 'master' | 'photographer'
		profilePicture: string
		uploads: number
		camera: string
	}>
>

interface Create {
	name: string
	email: string
	password: string
	passwordConfirmation: string
	role: string
	userTeamId: string | number
}

type ShowRequest = WithIdParams

interface ShowResponse {
	team: {
		id: number
		logo: string
		name: string
		slug: string
	}
	name: string
	email: string
	role: UserRoles
	profilePicture: string | null
	uploads: number
	sells: number
	sellsValue: number
}

type Profile = ShowResponse

interface Update extends WithIdParams {
	body: {
		name?: string
		email?: string
		role?: string
		camera?: string
	}
}

type Delete = WithIdParams

interface DeleteRequest extends WithIdParams {
	forceDelete: boolean
}

export type {
	ListRequest,
	List,
	Create,
	ShowRequest,
	ShowResponse,
	Profile,
	Update,
	Delete,
	DeleteRequest,
}
