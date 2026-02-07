import { FieldError } from 'react-hook-form'

export default function inputIsValid(
	error: FieldError | undefined,
	touched: boolean | undefined
) {
	if (!touched) {
		return undefined
	}

	if (error) {
		return 'error'
	}

	return undefined
}
