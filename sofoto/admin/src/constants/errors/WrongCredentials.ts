import { ErrorModel, ModalModel } from '@/models'

import CustomError from './CustomError'

export default class WrongCredentialsError extends CustomError {
	public static get serviceName() {
		return 'authRepository/signIn'
	}

	constructor(action: ErrorModel.ActionProps) {
		super(action, 'WrongCredentials')
	}

	public get payload(): ModalModel.Error {
		return {
			title: 'Dados incorretos',
			message: 'Email ou senha inválido(s)',
			buttonLabel: 'Tentar novamente',
		}
	}
}
