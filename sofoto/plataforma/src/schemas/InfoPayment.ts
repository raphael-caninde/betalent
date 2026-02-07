import * as yup from 'yup'

function removeNonDigits(cpf: string): string {
	return cpf.replace(/[^\d]/g, '')
}

function validateCPF(cpf: string): boolean {
	if (cpf.length !== 11) {
		return false
	}

	let sum = 0
	for (let i = 0; i < 9; i++) {
		sum += parseInt(cpf.charAt(i)) * (10 - i)
	}
	let firstDigit = 11 - (sum % 11)

	if (firstDigit > 9) {
		firstDigit = 0
	}

	if (parseInt(cpf.charAt(9)) !== firstDigit) {
		return false
	}

	sum = 0
	for (let i = 0; i < 10; i++) {
		sum += parseInt(cpf.charAt(i)) * (11 - i)
	}
	let secondDigit = 11 - (sum % 11)

	if (secondDigit > 9) {
		secondDigit = 0
	}

	if (parseInt(cpf.charAt(10)) !== secondDigit) {
		return false
	}

	return true
}

export default class InfoPaymentSchema {
	static info = yup.object({
		name: yup.string().required(),
		cpf: yup
			.string()
			.transform(removeNonDigits)
			.test('cpf', 'CPF inválido', (value) => {
				if (!value) return false
				return validateCPF(value)
			})
			.length(11, 'O CPF deve conter exatamente 11 dígitos')
			.required(),
		cep: yup
			.string()
			.transform(removeNonDigits)
			.length(8, 'O CPF deve conter exatamente 8 dígitos')
			.required(),
		address: yup.string().required(),
		state: yup.string().required(),
		city: yup.string().required(),
		neighborhood: yup.string().required(),
		number: yup.string().required(),
		check: yup.boolean().required().isTrue(),
	})

  static infoPicture = yup.object({
		name: yup.string().required(),
		cpf: yup
			.string()
			.transform(removeNonDigits)
			.test('cpf', 'CPF inválido', (value) => {
				if (!value) return false
				return validateCPF(value)
			})
			.length(11, 'O CPF deve conter exatamente 11 dígitos')
			.required(),
		// check: yup.boolean().required().isTrue(),
	})
}
