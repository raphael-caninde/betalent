type ListOrders = WithMeta<
	Array<{
		id: number
		clientId: number
		value: number
		readyToDeliver: boolean
		status: 'delivered' | 'paid' | 'refunded' | 'draft' | 'dispatched'
		transactionId: string
		createdAt: string
		updatedAt: string
		images: Array<{
			code: number
		}>
		events: Array<string>
		client: {
			id: number
			name: string
			email: string
			telephone: string
			instagram: string
			profilePicture: string
			mercadoPagoCustomerId: string
			mercadoPagoDefaultCardId: string
			rememberMeToken: string
			createdAt: string
			updatedAt: string
		}
	}>
>

type List = WithMeta<
	Array<{
		id: number
		name: string
		email: string
		telephone: string
		profilePicture: string
	}>
>

type ListOrdersRequest = {
	page: number
	status: string
	id: number
}

type Show = {
	id: number
	name: string
	email: string
	telephone: string
	instagram?: string
	profilePicture: string
}

type ListRequest = {
	page: number
	search?: string
}

interface Create {
	name: string
	email: string
}

type ShowRequest = WithIdParams

interface ShowResponse {
	id: number
	name: string
	email: string
	instagram?: string
	profilePicture: string | null
	telephone: string
}

interface AddressType {
	id: number
	client_id: number
	cep: string
	address: string
	neighborhood: string
	number: string
	complement: string
	city: string
	state: string
	is_charge_address: string
	created_at: string
	updated_at: string
}

interface Update extends WithIdParams {
	name?: string
	email?: string
	telephone?: string
}

type UpdateRequest = {
	name: string
	email: string
	telephone?: string
}

type Destroy = WithIdParams

export type {
	Show,
	List,
	ListRequest,
	ListOrdersRequest,
	Create,
	ShowRequest,
	ShowResponse,
	ListOrders,
	Update,
	UpdateRequest,
	Destroy,
	AddressType,
}
