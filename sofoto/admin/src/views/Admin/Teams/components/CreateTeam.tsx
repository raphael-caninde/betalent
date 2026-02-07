import { useForm } from 'react-hook-form'

import { TeamModel } from '@/models'
import { teamRepository } from '@/repositories'
import { TeamSchema } from '@/schemas'
import {
	Button,
	Checkbox,
	Flex,
	FormControl,
	FormErrorMessage,
	FormLabel,
	Input,
	ModalBody,
	ModalCloseButton,
	ModalContent,
	ModalFooter,
	ModalHeader,
	ModalOverlay,
	Modal as ModalPrimitive,
	useColorModeValue,
	useToast,
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { yupResolver } from '@hookform/resolvers/yup'

const messages = {
	title: 'Criar Time',
	name: 'Nome',
	namePlaceholder: 'Nome do usuário',
	email: 'Email',
	emailPlaceholder: 'Email do usuário',
	password: 'Senha',
	passwordPlaceholder: 'Senha',
	passwordConfirmation: 'Confirmação da senha',
	passwordConfirmationPlaceholder: 'Senha',
	role: 'Permissões',
	rolePlaceholder: 'Selecione uma permissão',
	close: 'Fechar',
}

const CreateTeam = NiceModal.create(() => {
	const modal = useModal()
	const [createTeamMutation, { isLoading }] = teamRepository.useCreateMutation()
	const toast = useToast()

	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
	} = useForm<TeamModel.Create>({
		resolver: yupResolver(TeamSchema.create),
		mode: 'all',
	})

	async function onClose() {
		reset()
		await modal.hide()
		modal.remove()
	}

	const onSubmit = handleSubmit(async (data) => {
		try {
			await createTeamMutation(data)

			reset()
			toast({
				title: 'Time criado.',
				description: 'O Time foi criado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
			void onClose()
		} catch (error) {
			toast({
				title: 'Erro ao criar time.',
				description:
					'Ocorreu um erro ao criar o time. Por favor, tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	})

	const colors = {
		textInput: useColorModeValue('navy.700', 'white'),
		textInputPlaceholder: useColorModeValue('gray.400', 'gray.500'),
	}

	return (
		<ModalPrimitive onClose={onClose} isOpen={modal.visible} isCentered>
			<ModalOverlay />
			<form onSubmit={onSubmit}>
				<ModalContent
					maxWidth={{ base: '95%', md: '600px' }}
					maxH={{ base: '75%' }}
					overflowY='auto'
				>
					<ModalHeader display='flex' alignItems='center' gap='8px'>
						Criar Time
					</ModalHeader>
					<ModalCloseButton />
					<ModalBody>
						<Flex gap='12px' direction='column'>
							<FormControl isInvalid={!!errors.name}>
								<FormLabel>Nome</FormLabel>
								<Input
									placeholder='Nome do time'
									{...register('name')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.name?.message}</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.slug}>
								<FormLabel>Slug</FormLabel>
								<Input
									placeholder='Slug do time'
									{...register('slug')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.slug?.message}</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.teamAddress}>
								<FormLabel>Endereço</FormLabel>
								<Input
									placeholder='Endereço do time'
									{...register('teamAddress')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>
									{errors.teamAddress?.message}
								</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.mainPhotographer}>
								<FormLabel>Fotógrafo</FormLabel>
								<Input
									placeholder='Fotógrafo principal'
									{...register('mainPhotographer')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>
									{errors.mainPhotographer?.message}
								</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.instagram}>
								<FormLabel>Instagram</FormLabel>
								<Input
									placeholder='Instagram do time'
									{...register('instagram')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.instagram?.message}</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.physicalProduct}>
								<FormLabel>Produto Fisico</FormLabel>
								<Checkbox
									{...register('physicalProduct')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								>
									Produto Fisico
								</Checkbox>
								<FormErrorMessage>
									{errors.physicalProduct?.message}
								</FormErrorMessage>
							</FormControl>
						</Flex>
					</ModalBody>
					<ModalFooter mt='24px' gap='16px'>
						<Button
							isLoading={isLoading}
							variant='brand'
							type='submit'
							disabled={isLoading}
						>
							{messages.title}
						</Button>
						<Button onClick={onClose} variant='light'>
							{messages.close}
						</Button>
					</ModalFooter>
				</ModalContent>
			</form>
		</ModalPrimitive>
	)
})

export default CreateTeam
