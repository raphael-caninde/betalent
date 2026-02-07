import { useCallback, useEffect, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useForm } from 'react-hook-form'

import { CustomSelect } from '@/components/atoms'
import { EventModel } from '@/models'
import { teamRepository } from '@/repositories'
import { EventSchema } from '@/schemas'
import { eventService } from '@/services'
import { useAppSelector } from '@/store/hooks'
import {
	Box,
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
	Text,
	useColorModeValue,
} from '@chakra-ui/react'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { yupResolver } from '@hookform/resolvers/yup'

const messages = {
	title: 'Criar evento',
	date: 'Data',
	address: 'Local do Evento',
	startTime: 'Hora de inicio',
	endTime: 'Hora do término',
	eventBanner: 'Imagem do evento',
	close: 'Fechar',
	titlePlaceholder: 'Título do evento',
	titleInput: 'Título',
	type: 'Tipo',
	event: 'Evento primário',
}

const CreateEvent = NiceModal.create<{
	events: Array<{
		id: number
		title: string
		start: string
		end: string
		type: 'primary' | 'secondary'
	}>
}>((events) => {
	const [imagemBlob, setImagemBlob] = useState<string | null>(null)
	const [showEventSelect, setShowEventSelect] = useState<
		'primary' | 'secondary' | null
	>(null)
	const {
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!

	const modal = useModal()
	const { execute: createNewEvent, isLoading } = eventService.create()
	const [teamListOptions, setTeamListOptions] =
		useState<Array<{ label: string; value: string | number }>>()

	const [eventsOptions, setEventsOptions] =
		useState<Array<{ label: string; value: string | number }>>()

	const [getTeamList, { data: dataTeams, isSuccess: isSuccessTeams }] =
		teamRepository.useGetTeamsListMutation()

	const {
		handleSubmit,
		register,
		formState: { errors },
		reset,
		setValue,
	} = useForm<EventModel.Create>({
		resolver: yupResolver(EventSchema.create),
		mode: 'all',
	})

	const types = [
		{
			label: 'Primário',
			value: 'primary',
		},
		{
			label: 'Secundário',
			value: 'secondary',
		},
	]

	const onDrop = useCallback(
		(acceptedFiles: Array<File>) => {
			if (acceptedFiles.length > 0) {
				setValue('eventBanner', acceptedFiles[0])
				const file = acceptedFiles[0]
				const reader = new FileReader()

				reader.onload = () => {
					if (typeof reader.result === 'string') {
						setImagemBlob(reader.result)
					}
				}
				reader.readAsDataURL(file)
			}
		},
		[setValue]
	)

	const { getRootProps, getInputProps } = useDropzone({
		maxFiles: 1,
		accept: {
			'image/png': ['.png'],
			'image/jpg': ['.jpg'],
		},
		onDrop,
	})

	async function onClose() {
		await modal.hide()
		modal.remove()
	}

	const onSubmit = handleSubmit(async (data) => {
		await createNewEvent(data, () => {
			reset()
			void onClose()
		})
	})

	const colors = {
		textInput: useColorModeValue('navy.700', 'white'),
		textInputPlaceholder: useColorModeValue('gray.400', 'gray.500'),
		inputBgColor: useColorModeValue('secondaryGray.200', 'navy.900'),
		inputBorderColor: useColorModeValue('navy.900', 'secondaryGray.200'),
	}

	useEffect(() => {
		const getTeams = async () => {
			if (_user.role === 'master') {
				try {
					await getTeamList({ page: 1, perPage: '1000' })
				} catch {
					/* empty */
				}
			}
		}

		void getTeams()
	}, [_user, getTeamList])

	useEffect(() => {
		setTeamListOptions(
			dataTeams?.data.map((item) => {
				return { value: item.id, label: item.name }
			})
		)
		setEventsOptions(
			events.events.map((event) => {
				return { value: event.id, label: event.title }
			})
		)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isSuccessTeams])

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
							<FormControl isInvalid={!!errors.type}>
								<FormLabel>{messages.type}</FormLabel>
								<CustomSelect
									placeholder='Selecione um tipo'
									variant='filled'
									onChange={(newValue) => {
										setValue(
											'type',
											(newValue as { label: string; value: string }).value
										)
										setShowEventSelect(
											(newValue as { label: string; value: string }).value as
												| 'primary'
												| 'secondary'
										)
									}}
									isClearable
									options={types}
								/>
								<FormErrorMessage>{errors.type?.message}</FormErrorMessage>
							</FormControl>
							{showEventSelect === 'secondary' && (
								<FormControl isInvalid={!!errors.eventId}>
									<FormLabel>{messages.event}</FormLabel>
									<CustomSelect
										placeholder='Selecione um evento primário'
										variant='filled'
										onChange={(newValue) => {
											setValue(
												'eventId',
												Number(
													(newValue as { label: string; value: string }).value
												)
											)
										}}
										isClearable
										options={eventsOptions}
									/>
									<FormErrorMessage>{errors.eventId?.message}</FormErrorMessage>
								</FormControl>
							)}
							{_user.role === 'master' &&
								teamListOptions &&
								teamListOptions?.length > 0 && (
									<FormControl isInvalid={!!errors.teamId}>
										<FormLabel>Times</FormLabel>
										<CustomSelect
											placeholder='Selecione o time'
											variant='filled'
											isOrder
											onChange={(newValue) => {
												setValue(
													'teamId',
													(newValue as { label: string; value: string }).value
												)
											}}
											options={teamListOptions}
										/>
										<FormErrorMessage>
											{errors.teamId?.message}
										</FormErrorMessage>
									</FormControl>
								)}

							<FormControl isInvalid={!!errors.title}>
								<FormLabel>{messages.titleInput}</FormLabel>
								<Input
									placeholder={messages.titlePlaceholder}
									{...register('title')}
									_placeholder={{
										color: colors.textInputPlaceholder,
									}}
									textColor={colors.textInput}
								/>
								<FormErrorMessage>{errors.title?.message}</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.eventAddress}>
								<FormLabel>{messages.address}</FormLabel>
								<Input
									type='text'
									placeholder={messages.address}
									{...register('eventAddress')}
									style={{
										color: colors.textInput,
									}}
								/>
								<FormErrorMessage>
									{errors.eventAddress?.message}
								</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.occurredAt}>
								<FormLabel>{messages.date}</FormLabel>
								<Input
									type='date'
									placeholder={messages.date}
									{...register('occurredAt')}
									style={{
										color: colors.textInput,
									}}
								/>
								<FormErrorMessage>
									{errors.occurredAt?.message}
								</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.eventStart}>
								<FormLabel>{messages.startTime}</FormLabel>
								<Input
									type='time'
									placeholder={messages.startTime}
									{...register('eventStart')}
									style={{
										color: colors.textInput,
									}}
								/>
								<FormErrorMessage>
									{errors.eventStart?.message}
								</FormErrorMessage>
							</FormControl>

							<FormControl isInvalid={!!errors.eventEnd}>
								<FormLabel>{messages.endTime}</FormLabel>
								<Input
									type='time'
									placeholder={messages.endTime}
									{...register('eventEnd')}
									style={{
										color: colors.textInput,
									}}
								/>
								<FormErrorMessage>{errors.eventEnd?.message}</FormErrorMessage>
							</FormControl>

							<FormControl>
								<FormLabel>{messages.eventBanner}</FormLabel>
								<Text color='gray.400' fontSize='sm' fontWeight='400' mb='4'>
									Imagem 295x207 Horizontal
								</Text>
								{imagemBlob && (
									<Flex justifyContent='center' mb='4'>
										<img
											src={imagemBlob || ''}
											alt='horizontal'
											style={{
												width: '100%',
												maxWidth: '295px',
												maxHeight: '207px',
											}}
										/>
									</Flex>
								)}
								<Box
									bg={colors.inputBgColor}
									{...getRootProps({ className: 'dropzone' })}
									borderRadius='16px'
									py='40px'
									display='flex'
									alignItems='center'
									justifyContent='center'
									cursor='pointer'
									border='2px solid'
									borderColor={colors.inputBorderColor}
									borderStyle='dashed'
									mb='6'
								>
									<input {...getInputProps()} />
									<p>Arraste a imagem ou clique aqui</p>
								</Box>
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

export default CreateEvent
