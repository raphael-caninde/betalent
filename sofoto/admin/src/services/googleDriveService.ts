import googleDriveRepository from '@/repositories/googleDriveRepository'
import { useToast } from '@chakra-ui/react'

function useUploadFromGoogleDrive() {
	const toast = useToast()

	const [_uploadFromFolder, { isLoading }] =
		googleDriveRepository.useUploadFromFolderMutation()

	async function execute() {
		try {
			await _uploadFromFolder({}).unwrap()

			toast({
				title: 'Drive iniciado com sucesso!',
				description: `O processamento das imagens do Drive foi iniciado.`,
				status: 'success',
				duration: 5000,
				isClosable: true,
			})
		} catch (error: any) {
			if (error?.data?.needsConnection) {
				toast({
					title: 'Google Drive não conectado',
					description:
						'Conecte sua conta do Google Drive antes de fazer upload.',
					status: 'warning',
					duration: 6000,
					isClosable: true,
				})

				return
			}

			const errorMessage =
				error?.data?.error ||
				error?.data?.details ||
				error?.message ||
				'Erro desconhecido ao iniciar processamento'

			toast({
				title: 'Erro ao iniciar processamento',
				description: errorMessage,
				status: 'error',
				duration: 6000,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

function useConnectGoogleDrive() {
	const toast = useToast()

	const [_connectGoogleDrive, { isLoading }] =
		googleDriveRepository.useConnectGoogleDriveMutation()

	async function execute() {
		try {
			const response = await _connectGoogleDrive({}).unwrap()

			if (response.authUrl) {
				window.location.href = response.authUrl
			}
		} catch (error: any) {
			const errorMessage =
				error?.data?.error ||
				error?.message ||
				'Erro ao conectar com Google Drive'

			toast({
				title: 'Erro na conexão',
				description: errorMessage,
				status: 'error',
				duration: 6000,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

function useGoogleDriveCredencials() {
	const toast = useToast()
	const [trigger] = googleDriveRepository.useLazyCredencialsGoogleDriveQuery()

	const getCredencials = async () => {
		try {
			const response = await trigger({}).unwrap()

			return response
		} catch (error: any) {
			const errorMessage =
				error?.data?.error ||
				error?.message ||
				'Erro ao buscar credenciais do Google Drive'

			toast({
				title: 'Erro na conexão',
				description: errorMessage,
				status: 'error',
				duration: 6000,
				isClosable: true,
			})

			return null
		}
	}

	return { getCredencials }
}

function useSaveGoogleDriveFolders() {
	const toast = useToast()

	const [_saveGoogleDriveFolders, { isLoading }] =
		googleDriveRepository.useSaveGoogleDriveFoldersMutation()

	async function execute(rootFolderId: string) {
		try {
			await _saveGoogleDriveFolders(rootFolderId).unwrap()

			toast({
				title: 'Pasta raiz salva com sucesso!',
				description: 'O Google Drive agora está vinculado a esta pasta.',
				status: 'success',
				duration: 5000,
				isClosable: true,
			})
		} catch (error: any) {
			const errorMessage =
				error?.data?.error ||
				error?.message ||
				'Erro ao salvar a pasta raiz do Google Drive'

			toast({
				title: 'Erro ao salvar pasta',
				description: errorMessage,
				status: 'error',
				duration: 6000,
				isClosable: true,
			})
		}
	}

	return { execute, isLoading }
}

export default {
	uploadFromGoogleDrive: useUploadFromGoogleDrive,
	connectGoogleDrive: useConnectGoogleDrive,
	credencialsGoogleDrive: useGoogleDriveCredencials,
	saveGoogleDriveFolders: useSaveGoogleDriveFolders,
}
