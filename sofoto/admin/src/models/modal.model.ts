import { AddressType } from './client.model'

interface Base {
	title: string
	message: string
	buttonLabel?: string
	variant?: 'brand'
}

type Error = Partial<Base>

interface Confirm extends Base {
	onConfirm: CallableFunction
}
interface Address extends Base {
	address?: AddressType
}

interface ConfirmWInput extends Base {
	onConfirm: CallableFunction
	confirmText: string
}

interface ConfirmInputValue extends Base {
	onConfirm: CallableFunction
}

export type { Error, Confirm, ConfirmWInput, Address, ConfirmInputValue }
