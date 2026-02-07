import React, { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { PatternFormat } from 'react-number-format'

import { ClientModel } from '@/models'
import ClientSchema from '@/schemas/Client'
import clientService from '@/services/clientService'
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
	title: 'Editar cliente',

	email: 'Email',
	emailPlaceholder: 'Email do usuário',
	name: 'Nome',
	namePlaceholder: 'Nome do usuário',
	telephone: 'Telefone',
	telephonePlaceholder: 'Telefone do usuário',
	close: 'Fechar',
}

const EditClient = NiceModal.create<{
	clientId: number
	clientInfo: ClientModel.ShowResponse
}>(({ clientId, clientInfo }) => {
	const modal = useModal()

	const { execute: updateClient } = clientService.updateClient()
	const {
		handleSubmit,
		register,
		formState: { errors },
		setValue,
		reset,
	} = useForm<ClientModel.UpdateRequest>({
		resolver: yupResolver(ClientSchema.update),
		mode: 'all',
	})

	async function onClose() {
		reset()

		await modal.hide()
		modal.remove()
	}

	useEffect(() => {
		setValue('name', clientInfo.name)
		setValue('email', clientInfo.email)
		setValue('telephone', clientInfo.telephone)
	}, [clientInfo, modal.visible, setValue])

	const onSubmit = handleSubmit(async (data) => {
		await updateClient({ id: clientId, body: data }, () => {
			void onClose()
			reset()
		})
	})

	const colors = {
		textInput: useColorModeValue('navy.700', 'white'),
		textInputPlaceholder: useColorModeValue('gray.400', 'gray.500'),
	}

	const input = {
		width: '100%',
		minWidth: '0px',
		outline: '2px solid transparent',
		outlineOffset: '2px',
		fontWeight: 400,
		border: '1px solid',
		borderColor: 'inherit',
		background: 'inherit',
		color: useColorModeValue('navy.700', 'white'),
		placeholder: useColorModeValue('gray.400', 'gray.500'),
		padding: '7px 16px',
		borderRadius: '6px',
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

							<FormControl isInvalid={!!errors.telephone}>
								<FormLabel>{messages.telephone}</FormLabel>
								<PatternFormat
									placeholder={messages.telephonePlaceholder}
									style={{ ...input }}
									format='(##) #####-####'
									value={clientInfo.telephone}
									onChange={(values) =>
										setValue('telephone', values.target.value)
									}
								/>
								<FormErrorMessage>{errors.telephone?.message}</FormErrorMessage>
							</FormControl>
						</Flex>
					</ModalBody>
					<ModalFooter mt='24px' gap='16px'>
						<Button
							// isLoading={isLoading}
							variant='brand'
							type='submit'
							// disabled={isLoading}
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

export default EditClient
