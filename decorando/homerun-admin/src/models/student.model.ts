import { MultiValue } from 'react-select'

export interface AddStudentRequest {
	class: MultiValue<{ value: string | number; label: string }>
	name: string
	email: string
	cpf: string
	cep: string
	address: string
	number: string
	district: string
	city: string
	state: string
	password: string
	image: Array<File>
}
