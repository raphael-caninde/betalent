import { Api } from '@/config/api'
import CatchAxios from '@/helpers/catchAxios'
import { AuthModel } from '@/models'
import { ProfileResponse } from '@/models/auth.model'
import { toast } from 'react-hot-toast'

export default class AuthService {
	@CatchAxios('Ocorreu um erro ao fazer o login', true)
	public static async login(payload: AuthModel.SingInRequest) {
		const response = await Api.post('/login', payload)

		return response.data
	}

	@CatchAxios('Ocorreu um erro ao criar um novo usuário', true)
	public static async register(payload: AuthModel.SignUpRequest) {
		const response = await Api.post('/signup', payload)

		return response.data
	}

	public static async profile(token: string) {
		const response = await Api.get('/profile', {
			headers: {
				Authorization: `bearer ${token}`,
			},
			cache: false,
		})

		const responseProp: ProfileResponse = response.data

		return responseProp
	}

	public static async forgot(email: string) {
		const response = await Api.get(`/password/forgot?email=${email}`)

		return response.data
	}

	@CatchAxios('Ocorreu um erro ao tentar criar nova senha', true)
	public static async changePassword(payload: AuthModel.ForgotPayload) {
		const response = await Api.post(`/password/forgot`, payload)

		if (response) {
			toast.success('Senha alterada com sucesso!', {
				position: 'bottom-right',
			})
		}

		return response.data
	}

	@CatchAxios('Ocorreu um erro ao enviar o código de autenticação', true)
	public static async getToken(payload: AuthModel.GetTokenPayload) {
		const response = await Api.post(`/generate/token`, payload)

		if (response) {
			toast.success('Token enviado com sucesso!', {
				position: 'bottom-right',
			})
		}

		return response.data
	}

	@CatchAxios('Ocorreu um erro ao fazer o login', true)
	public static async loginWithCode(payload: AuthModel.SingInTokenRequest) {
		const response = await Api.post('/token/login', payload)

		return response.data
	}
}
