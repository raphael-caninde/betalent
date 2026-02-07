type ListRequest = {
	page?: number
	search?: string
	perPage?: string
}

type ListTeam = Array<{
	id: number
	name: string
	logo: string | null
	totalUsers: number
	slug: string
	accessToken: string | null
	physicalProduct: boolean | null
	bannerImage: string | null
	mainPhotographer: string | null
	instagram: string | null
	teamAddress: string | null
	createdAt: string
	updatedAt: string
	bannerUrl: string | null
}>

type List = WithMeta<ListTeam>

type Create = {
	name: string
	slug: string
	teamAddress: string
	physicalProduct: boolean
	instagram: string
	mainPhotographer: string
}

type ShowRequest = WithIdParams

type responseData = {
	createdAt: string
	id: number
	isActive: number
	name: string
	slug: string
	updatedAt: string
}

type gatewayData = {
	clientId: string
	clientSecret: string
	certificate: string
	certificateKey: string
	pixKey: string
	accessToken: string
	expiresIn: string
}

type googleDrive = {
	isConnected: boolean
	rootFolderId: string
}

interface ShowResponse {
	name: string
	logo: string
	totalUsers: number
	mainPhotographer: string
	bannerUrl: string
	instagram: string
	teamAddress: string
	accessToken: string
	status: string
	gateway: responseData
	gatewayData: gatewayData
	googleDrive: googleDrive
}
interface ShowLogoResponse {
	logo: string
}

interface Update extends WithIdParams {
	name: string
	instagram?: string
	mainPhotographer?: string
	teamAddress?: string
	slug?: string
	physicalProduct?: boolean
}

interface UpdateInfos extends WithIdParams {
	name: string
	instagram?: string
	mainPhotographer?: string
	teamAddress?: string
	slug?: string
	physicalProduct?: boolean
}

interface UpdateImageBanner extends WithIdParams {
	body: FormData
}

type Destroy = WithIdParams

type Dashboard = {
	totalEvents: number
	totalImages: number
}

export type {
	ListRequest,
	List,
	ListTeam,
	Create,
	Dashboard,
	ShowRequest,
	ShowResponse,
	ShowLogoResponse,
	Update,
	UpdateInfos,
	UpdateImageBanner,
	Destroy,
}
