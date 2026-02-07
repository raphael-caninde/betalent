import { WrongCredentialsError } from '@/constants/errors'
import { ErrorModel, ModalModel } from '@/models'

export default class ActionError {
	private customErrors = [WrongCredentialsError]

	constructor(private action: ErrorModel.ActionProps) {}

	private get errorMessage() {
		const payloadDataError = this.action?.payload?.data
		const payloadInternalError = this.action?.error

		const defaultMessage = 'Ocorreu um erro desconhecido!'

		if (payloadDataError) {
			if (payloadDataError.message) {
				return payloadDataError.message || defaultMessage
			}

			if (payloadDataError.errors) {
				const error = payloadDataError.errors[0]

				return error.field
					? `[Campo ${error.field}] - ${error.message}`
					: error.message
			}

			return defaultMessage
		}

		if (payloadInternalError) {
			if (!payloadInternalError.message) {
				return defaultMessage
			}

			if (payloadInternalError.message === 'Rejected') {
				return `${payloadInternalError.message} - ${JSON.stringify(
					this.action.payload
				)}`
			}

			return payloadInternalError.message
		}

		return defaultMessage
	}

	private get customError(): ModalModel.Error | undefined {
		const Handler = this.customErrors.find(
			(customError) => customError.serviceName === this.action.serviceName
		)

		if (Handler) {
			return new Handler(this.action).payload
		}

		return undefined
	}

	private logoutMiddleware(next: () => ModalModel.Error) {
		if (this.action.payload?.status === 401) {
			window.location.assign('/sair')

			return { payload: undefined }
		}

		const payloadFunc = next.bind(this)

		return { payload: payloadFunc() }
	}

	public get error() {
		return this.logoutMiddleware(this.getPayload)
	}

	private getPayload(): ModalModel.Error {
		if (this.customError) {
			return this.customError
		}

		return {
			title: 'Algo deu errado',
			buttonLabel: 'Fechar',
			message: this.errorMessage,
		} satisfies ModalModel.Error
	}
}
