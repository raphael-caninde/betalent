import { Api } from '@/config/api'
import CatchAxios from '@/helpers/catchAxios'
import { AuthModel } from '@/models'
import {
	AddressResponse,
	AddressType,
	ProfileRequest,
} from '@/models/profile.model'

export default class ProfileService {
	@CatchAxios('Ocorreu um erro ao salvar os dados', true)
	public static async profile(payload: ProfileRequest, token: string) {
		const response = await Api.post('/profile', payload, {
			headers: {
				Authorization: `bearer ${token}`,
			},
		})

		return response.data
	}

	@CatchAxios('Ocorreu um erro ao salvar os dados', true)
	public static async address(payload: AddressType, token: string) {
		const response = await Api.post('/profile/address', payload, {
			headers: {
				Authorization: `bearer ${token}`,
			},
		})

		return response.data
	}

	@CatchAxios('Ocorreu um erro ao salvar os dados', true)
	public static async getAddress(token: string) {
		const response = await Api.get('/profile/address', {
			headers: {
				Authorization: `bearer ${token}`,
			},
		})

		const responseAddres: AddressResponse = response.data

		return responseAddres
	}
}
