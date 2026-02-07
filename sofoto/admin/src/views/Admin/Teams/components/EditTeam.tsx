import { useEffect } from 'react'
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
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { yupResolver } from '@hookform/resolvers/yup'

const messages = {
	title: 'Editar time',
	close: 'Fechar',
}

const EditUser = NiceModal.create<{
	teamId: number
	teamInfo: {
		id: number
		name: string
		mainPhotographer: string
		slug: string
		teamAddress: string
		logo: string
		physicalProduct: boolean
		instagram: string
	}
}>(({ teamInfo }) => {
	const modal = useModal()

	const [updateTeam, { isLoading }] = teamRepository.useUpdateMutation()

	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
		setValue,
	} = useForm<TeamModel.Update>({
		resolver: yupResolver(TeamSchema.update),
		mode: 'all',
	})

	async function onClose() {
		reset()
		await modal.hide()
		modal.remove()
	}

	useEffect(() => {
		if (modal.visible) {
			setValue('name', teamInfo.name)
			setValue('slug', teamInfo.slug)
			setValue('instagram', teamInfo.instagram)
			setValue('mainPhotographer', teamInfo.mainPhotographer)
			setValue('physicalProduct', teamInfo.physicalProduct)
			setValue('teamAddress', teamInfo.teamAddress)
		}
	}, [teamInfo, modal.visible, setValue])

	const onSubmit = handleSubmit(async (data) => {
		await updateTeam({
			id: Number(teamInfo.id),
			name: data.name,
			instagram: data.instagram,
			slug: data.slug,
			teamAddress: data.teamAddress,
			mainPhotographer: data.mainPhotographer,
			physicalProduct: data.physicalProduct,
		})

		void onClose()
		reset()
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
						{messages.title}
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

export default EditUser
