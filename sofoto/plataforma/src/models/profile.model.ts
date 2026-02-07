interface ProfileType {
	name?: string
	telephone?: string
	email?: string
	cpf?: string
	avatar?: File
}

interface ProfileRequest extends FormData {
	name?: string
	telephone?: string
	email?: string
	cpf?: string
	avatar?: File
}

interface AddressType {
	cep: string
	address: string
	state: string
	city: string
	neighborhood: string
	number: string
	complement: string
	isChargeAddress: boolean
}

interface AddressResponse {
	response: {
		id: number
		client_id: number
		cep: string
		address: string
		neighborhood: string
		number: string
		complement?: string
		city: string
		state: string
		is_charge_address: string
		created_at: string
		updated_at: string
	}
}

export type { ProfileType, ProfileRequest, AddressType, AddressResponse }
