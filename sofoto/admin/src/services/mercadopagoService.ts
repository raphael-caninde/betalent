import { MercadoPagoModel } from '@/models'
import mercadopagoRepository from '@/repositories/mercadoPagoRepository'
import { useToast } from '@chakra-ui/react'

function useGetAuthorization() {
	// const dispatch = useAppDispatch()

	const [_getAuthorization, { isLoading }] =
		mercadopagoRepository.useGetAuthorizationMutation()

	async function execute() {
		const payload = await _getAuthorization().unwrap()

		window.location.assign(payload.link)
	}

	return { execute, isLoading }
}

function useSetAccessToken() {
	const toast = useToast()

	const [_setAccessToken, { isLoading }] =
		mercadopagoRepository.useCreateAccessTokenMutation()

	async function execute(data: MercadoPagoModel.SetAccessToken) {
		try {
			await _setAccessToken(data).unwrap()
			toast({
				title: `Conta mercado pago conectada com sucesso.`,
				description:
					'A sua conta mercado pago foi conectada com sucesso e está pronta para uso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (err) {
			toast({
				title: `Erro ao conectar conta do mercado pago.`,
				description:
					'Ocorreu um erro ao conectar sua conta do mercado pago. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

export default {
	getAuthorization: useGetAuthorization,
	setAccessToken: useSetAccessToken,
}
