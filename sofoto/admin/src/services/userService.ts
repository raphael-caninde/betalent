import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

import { UserModel } from '@/models'
import { userRepository } from '@/repositories'
import { authCreators } from '@/store/ducks/auth'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { useToast } from '@chakra-ui/react'

let profileDidInit = false

const blockedRoutes = ['/sair']

function useGetProfile() {
	const { pathname } = useLocation()
	const dispatch = useAppDispatch()
	const { signed } = useAppSelector((state) => state.auth)

	const { data, isLoading, isFetching, refetch } =
		userRepository.useProfileQuery(undefined, {
			skip: !signed || blockedRoutes.includes(pathname),
		})

	useEffect(() => {
		if (!profileDidInit && data) {
			profileDidInit = true
			dispatch(authCreators.setUser(data))
		}
	}, [data, dispatch])

	return { isLoading, isFetching, refetch }
}

function useCreateNewUser() {
	const toast = useToast()

	const [_createNewUser, { isLoading }] = userRepository.useCreateMutation()

	async function execute(data: UserModel.Create, onSuccess: () => void) {
		try {
			await _createNewUser(data).unwrap()

			toast({
				title: 'Usuário criado.',
				description: 'O usuário foi criado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})

			onSuccess()
		} catch (error) {
			//
		}
	}

	return { execute, isLoading }
}

function useDeleteUser({ id }: UserModel.Delete) {
	const toast = useToast()

	const [_deleteUser, { isLoading }] = userRepository.useDeleteMutation()

	async function execute(forceDelete: boolean) {
		try {
			await _deleteUser({ id, forceDelete }).unwrap()

			toast({
				title: forceDelete ? 'Usuário deletado.' : 'Usuário inativado.',
				description: forceDelete
					? 'O usuário foi deletado com sucesso.'
					: 'Usuário foi inativado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: forceDelete
					? 'Erro ao deletar usuário.'
					: 'Erro ao inativar usuário.',
				description: forceDelete
					? 'Ocorreu um erro ao deletar o usuário. Por favor, tente novamente.'
					: 'Ocorreu um erro ao inativar o usuário. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

function useUpdateUser({ id, body }: UserModel.Update) {
	const toast = useToast()

	const [_updateUser, { isLoading }] = userRepository.useUpdateMutation()

	async function execute(
		data: UserModel.Update['body'],
		onSuccess: () => void
	) {
		try {
			await _updateUser({ id, body: { ...body, ...data } }).unwrap()

			toast({
				title: 'Usuário atualizado.',
				description: 'O usuário foi atualizado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})

			onSuccess()
		} catch (error) {
			//
		}
	}

	return { execute, isLoading }
}

function useActivateUser({ id }: UserModel.Delete) {
	const toast = useToast()

	const [_activeUser, { isLoading }] = userRepository.useActivateMutation()

	async function execute() {
		try {
			await _activeUser({ id }).unwrap()

			toast({
				title: 'Usuário ativado.',
				description: 'O usuário foi ativado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch (error) {
			toast({
				title: 'Erro ao ativar usuário.',
				description:
					'Ocorreu um erro ao ativar o usuário.Por favor, tente novamente.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

export default {
	getProfile: useGetProfile,
	update: useUpdateUser,
	delete: useDeleteUser,
	create: useCreateNewUser,
	activate: useActivateUser,
}
