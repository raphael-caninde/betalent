import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { CustomSelect } from '@/components/atoms'
import { ROLES } from '@/constants/appConfig'
import { UserModel } from '@/models'
import { teamRepository } from '@/repositories'
import UserSchema from '@/schemas/User'
import { userService } from '@/services'
import { useAppSelector } from '@/store/hooks'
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
	title: 'Criar usuário',
	name: 'Nome',
	namePlaceholder: 'Nome do usuário',
	email: 'Email',
	emailPlaceholder: 'Email do usuário',
	password: 'Senha',
	passwordPlaceholder: 'Senha',
	passwordConfirmation: 'Confirmação da senha',
	passwordConfirmationPlaceholder: 'Senha',
	role: 'Permissões',
	teamId: 'Time',
	rolePlaceholder: 'Selecione uma permissão',
	close: 'Fechar',
}

const CreateUser = NiceModal.create(() => {
	const modal = useModal()
	const {
		auth: { user },
	} = useAppSelector((state) => state)

	const _user = user!

	const { execute: createNewUser, isLoading } = userService.create()

	let data

	if (_user.role === 'master') {
		const { data: responseData } = teamRepository.useListQuery({
			page: 1,
			perPage: '1000',
		})

		data = responseData
	}

	const [roleSelected, setRoleSelected] = useState({ label: '', value: '' })

	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
		setValue,
	} = useForm<UserModel.Create>({
		resolver: yupResolver(UserSchema.create),
		mode: 'all',
	})

	async function onClose() {
		reset()
		await modal.hide()
		modal.remove()
	}

	const onSubmit = handleSubmit(async (payload) => {
		const payloadTreated = payload

		payloadTreated.userTeamId =
			_user.role === 'master' ? payload.userTeamId : Number(_user.team.id)

		await createNewUser(payloadTreated, () => {
			reset()
			void onClose()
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
								<FormLabel>{messages.name}</FormLabel>
								<Input
									placeholder={messages.namePlaceholder}
									{...register('name')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.name?.message}</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.email}>
								<FormLabel>{messages.email}</FormLabel>
								<Input
									type='email'
									placeholder={messages.emailPlaceholder}
									{...register('email')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.email?.message}</FormErrorMessage>
							</FormControl>
							<FormControl isInvalid={!!errors.password}>
								<FormLabel>{messages.password}</FormLabel>
								<Input
									type='password'
									placeholder={messages.passwordPlaceholder}
									{...register('password')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.password?.message}</FormErrorMessage>
							</FormControl>
							<FormControl isInvalid={!!errors.passwordConfirmation}>
								<FormLabel>{messages.passwordConfirmation}</FormLabel>
								<Input
									type='password'
									placeholder={messages.passwordConfirmationPlaceholder}
									{...register('passwordConfirmation')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>

								<FormErrorMessage>
									{errors.passwordConfirmation?.message}
								</FormErrorMessage>
							</FormControl>
							<FormControl isInvalid={!!errors.role}>
								<FormLabel>{messages.role}</FormLabel>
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
									isOrder
								/>
								<FormErrorMessage>{errors.role?.message}</FormErrorMessage>
							</FormControl>

							{_user.role === 'master' && (
								<FormControl isInvalid={!!errors.userTeamId}>
									<FormLabel>{messages.teamId}</FormLabel>
									<CustomSelect
										placeholder='Selecione o time'
										variant='filled'
										onChange={(newValue) => {
											setValue(
												'userTeamId',
												(newValue as { label: string; value: string }).value
											)
										}}
										options={data?.data.map((team) => {
											return { label: team.name, value: team.id }
										})}
										isOrder
									/>
									<FormErrorMessage>
										{errors.userTeamId?.message}
									</FormErrorMessage>
								</FormControl>
							)}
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

export default CreateUser
