import { ErrorModel, ModalModel } from '@/models'

export default abstract class CustomError {
	public static get serviceName(): string {
		throw new Error(`[${this.name}CustomError] - service name not assigned`)
	}

	constructor(private action: ErrorModel.ActionProps, private name: string) {}

	public get payload(): ModalModel.Error {
		throw new Error(`[${this.name}CustomError] - paylod method not implemented`)
	}
}
