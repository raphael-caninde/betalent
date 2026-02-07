import { cnpj as cnpjValidator, cpf as cpfValidator } from 'cpf-cnpj-validator'

export default class Validators {
	public static cnpj(cnpj: string) {
		return cnpjValidator.isValid(cnpj)
	}

	public static cpf(cpf: string) {
		return cpfValidator.isValid(cpf)
	}
}
