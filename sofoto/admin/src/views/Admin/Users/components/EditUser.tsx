import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

import { CustomSelect } from '@/components/atoms'
import { ROLES } from '@/constants/appConfig'
import { UserModel } from '@/models'
import UserSchema from '@/schemas/User'
import { userService } from '@/services'
import {
	Button,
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
	title: 'Editar usuário',
	nameInput: 'Nome',
	nameInputPlaceholder: 'Nome do usuário',
	emailInput: 'Email',
	emailInputPlaceholder: 'Email do usuário',
	roleInput: 'Permissões',
	roleInputPlaceholder: 'Selecione uma permissão',
	cameraInput: 'Câmera',
	cameraInputPlaceholder: 'Câmera',
	close: 'Fechar',
}

const EditUser = NiceModal.create<{
	userId: number
	userInfo: {
		id: number
		logo?: string
		name: string
		email: string
		uploads: number
		role: string
		camera: string
	}
}>(({ userId, userInfo }) => {
	const modal = useModal()
	const [roleSelected, setRoleSelected] = useState({ label: '', value: '' })

	const { execute: UpdateUser, isLoading } = userService.update({
		id: userId,
		body: {
			name: userInfo.name,
			email: userInfo.email,
			role: userInfo.role,
			camera: userInfo.camera,
		},
	})

	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
		setValue,
	} = useForm<UserModel.Update['body']>({
		resolver: yupResolver(UserSchema.update),
		mode: 'all',
	})

	async function onClose() {
		reset()
		await modal.hide()
		modal.remove()
	}

	useEffect(() => {
		if (modal.visible) {
			setValue('name', userInfo.name)
			setValue('email', userInfo.email)
			setValue('role', userInfo.role)
			setRoleSelected({ label: userInfo.role, value: userInfo.role })
			setValue('camera', userInfo.camera)
		}
	}, [userInfo, modal.visible, setValue])

	const onSubmit = handleSubmit(async (data) => {
		await UpdateUser(data, () => {
			void onClose()

			reset()
		})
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
								<FormLabel>{messages.nameInput}</FormLabel>
								<Input
									placeholder={messages.nameInputPlaceholder}
									{...register('name')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.name?.message}</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.email}>
								<FormLabel>{messages.emailInput}</FormLabel>
								<Input
									placeholder={messages.emailInputPlaceholder}
									{...register('email')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.email?.message}</FormErrorMessage>
							</FormControl>
							<FormControl isInvalid={!!errors.role}>
								<FormLabel>{messages.roleInput}</FormLabel>
								<CustomSelect
									placeholder='Selecione a permissão'
									variant='filled'
									value={roleSelected}
									onChange={(newValue) => {
										setValue(
											'role',
											(newValue as { label: string; value: string }).value
										)
										setRoleSelected({
											label: (newValue as { label: string; value: string })
												.value,
											value: (newValue as { label: string; value: string })
												.value,
										})
									}}
									options={ROLES.map((role) => {
										return { label: role, value: role }
									})}
								/>
								<FormErrorMessage>{errors.role?.message}</FormErrorMessage>
							</FormControl>
							<FormControl isInvalid={!!errors.camera}>
								<FormLabel>{messages.cameraInput}</FormLabel>
								<Input
									placeholder={messages.cameraInputPlaceholder}
									{...register('camera')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.camera?.message}</FormErrorMessage>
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
