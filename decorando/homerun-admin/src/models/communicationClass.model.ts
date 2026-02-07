import { MultiValue } from 'react-select'

export interface AddCommunicationClassRequest {
	type: string
	class: MultiValue<{ value: string | number; label: string }>
	chosenClass: string
	name: string
	text: string
}
