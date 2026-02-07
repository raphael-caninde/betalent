import { ListCEP } from '@/constants/ListCEP'

export const validateCEP = (cep: string): boolean => {
	for (const object of ListCEP) {
		const start = object.start.replace('-', '')
		const end = object.end.replace('-', '')
		const numericCEP = cep.replace('-', '')

		if (numericCEP >= start && numericCEP <= end && object.send) {
			return true
		}
	}
	return false
}
