import { useNavigate } from 'react-router-dom'

import { useAddNavigationName } from '@/hooks'
import { ClientModel } from '@/models'
import clientRepository from '@/repositories/clientRepository'
import { useToast } from '@chakra-ui/react'

function useShowClient({ id }: ClientModel.ShowRequest) {
	const { data, isLoading } = clientRepository.useShowQuery({ id })

	useAddNavigationName({ name: data?.name, path: `/clientes/${id}` })

	return { data, isLoading }
}

function useShowOrdersClient({
	id,
	page,
	status,
}: ClientModel.ListOrdersRequest) {
	const { data, isLoading, isSuccess } =
		clientRepository.useClientOrdersListQuery({
			id,
			page,
			status,
		})

	return { data, isLoading, isSuccess }
}

function useUpdateClient() {
	const toast = useToast()

	const [_updateClient, { isLoading }] = clientRepository.useEditMutation()

	async function execute(
		{
			id,
			body,
		}: {
			id: number
			body: {
				name: string
				email: string
				telephone?: string
			}
		},
		onSuccess: () => void
	) {
		try {
			await _updateClient({ id, ...body }).unwrap()
			toast({
				title: 'Cliente atualizado.',
				description: 'O Cliente foi atualizado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})

			onSuccess()
		} catch (error) {
			toast({
				title: 'Erro ao atualizar cliente.',
				description:
					'Ocorreu um erro ao atualizar o cliente. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

function useDeleteClient({ id }: ClientModel.ShowRequest) {
	const toast = useToast()
	const navigate = useNavigate()
	const [_deleteClient, { isLoading }] = clientRepository.useDeleteMutation()

	async function execute() {
		try {
			await _deleteClient({ id }).unwrap()
			navigate('/clientes')
			toast({
				title: 'Cliente deletado.',
				description: 'O Cliente foi deletado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: 'Erro ao deletar cliente.',
				description:
					'Ocorreu um erro ao deletar o cliente. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

export default {
	showClient: useShowClient,
	showOrdersClient: useShowOrdersClient,
	deleteClient: useDeleteClient,
	updateClient: useUpdateClient,
}
