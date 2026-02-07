/* eslint-disable @typescript-eslint/ban-types */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { toast } from 'react-hot-toast'

import axios, { AxiosError } from 'axios'

export type Handler = (err: any, context: any, ...args: any) => any

const Factory = (defaultError: string, useToast = true) => {
	return (target: any, key: string, descriptor: PropertyDescriptor) => {
		const { value } = descriptor

		// eslint-disable-next-line func-names
		descriptor.value = async function (...args: any[]) {
			try {
				const response = value.apply(this, args)
				const responseResolved = await response

				return { response: responseResolved }
			} catch (_) {
				const error = _ as Error | AxiosError

				if (axios.isAxiosError(error)) {
					const errorMessage = defaultError || error.response?.data?.message

					if (useToast) {
						toast.error(errorMessage, { position: 'bottom-right' })
					}

					return {
						error: { message: errorMessage },
					}
				}

				return { error: { message: defaultError } }
			}
		}

		return descriptor
	}
}

const CatchAxios = (defaultError = '', useToast = true) =>
	Factory(defaultError, useToast)

export default CatchAxios
