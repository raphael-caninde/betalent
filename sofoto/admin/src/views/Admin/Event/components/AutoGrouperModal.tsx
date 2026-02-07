/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState } from 'react'
import { useForm } from 'react-hook-form'

import { CustomSelect } from '@/components/atoms'
import { useTags } from '@/hooks'
import { userRepository } from '@/repositories'
import { filtersService } from '@/services'
import eventService from '@/services/eventService'
import {
	Button,
	Flex,
	FormControl,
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

const messages = {
	title: 'AutoGrouper',
	close: 'Fechar',
	submit: 'Executar AutoGrouper',
}

const AutoGrouperModal = NiceModal.create<{ eventId: number }>(
	({ eventId }) => {
		const modal = useModal()

		const { mainTypeTags, subTypeTags, genericTags, colorTags } = useTags()
		const [userId, setUserId] = useState<Option<number>>()

		const [isLoading, setIsLoading] = useState(false)

		const { generic, mainTypes, subTypes, color } = filtersService.listAllTags({
			mainTypeId: mainTypeTags?.selected?.value,
			eventId: Number(eventId),
		})

		const { handleSubmit, register } = useForm({
			mode: 'all',
		})

		const { execute: autoGrouper } = eventService.autoGrouper()

		const { data: users } = userRepository.useListQuery({ page: 1 })

		async function onClose() {
			await modal.hide()
			modal.remove()
		}

		const colors = {
			textInput: useColorModeValue('navy.700', 'white'),
			textInputPlaceholder: useColorModeValue('gray.400', 'gray.500'),
		}

		const onMainTypeChange = (option: any) => {
			mainTypeTags.dispatch(option)
			subTypeTags.reset()
		}

		const onSubTypeChange = (option: any) => {
			subTypeTags.dispatch(option)
		}

		const onGenericTagsChange = (options: any) => {
			genericTags.dispatch(options)
		}

		const onColorTagsChange = (options: any) => {
			colorTags.dispatch(options)
		}

		const onSubmit = handleSubmit(async (formData) => {
			setIsLoading(true)
			const tags: Array<number> | undefined = []

			if (mainTypeTags.selected) {
				tags.push(mainTypeTags.selected?.value)
				if (subTypeTags?.selected) {
					tags.push(subTypeTags?.selected?.value)
				}
			}
			if (colorTags?.selected) {
				if (Array.isArray(colorTags?.selected)) {
					colorTags?.selected.map(({ value }) => {
						return tags.push(value)
					})
				}
			}
			if (genericTags?.selected) {
				genericTags?.selected?.map(({ value }) => {
					return tags.push(value)
				})
			}
			const data = {
				id: Number(eventId),
				tags,
				startTime: formData.initialHour,
				endTime: formData.finalHour,
				groupSize: Number(formData?.groupSize),
				userId: Number(userId?.value),
				maxPhotoInterval: formData.maxPhotoInterval,
				maxPhotographerInterval: formData.maxPhotographerInterval,
			}

			await autoGrouper(data)
			setIsLoading(false)
			await onClose()
		})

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
								<FormControl>
									<FormLabel>Selecione um tipo</FormLabel>
									<CustomSelect
										placeholder='Selecione um tipo'
										variant='filled'
										value={mainTypeTags.selected}
										onChange={(newValue) => {
											onMainTypeChange(newValue)
										}}
										isClearable
										options={mainTypes}
									/>
								</FormControl>

								{mainTypeTags.selected && (
									<FormControl>
										<FormLabel>Selecione um subtipo</FormLabel>
										<CustomSelect
											placeholder='Selecione um subtipo'
											variant='filled'
											value={subTypeTags.selected}
											onChange={(newValue) => {
												onSubTypeChange(newValue)
											}}
											isClearable
											options={subTypes}
										/>
									</FormControl>
								)}

								<FormControl>
									<FormLabel>Selecione uma ou mais tags</FormLabel>
									<CustomSelect
										placeholder='Selecione uma ou mais tags'
										variant='filled'
										isMulti
										value={genericTags.selected}
										onChange={(newValue) => {
											onGenericTagsChange(newValue)
										}}
										isClearable
										options={generic}
									/>
								</FormControl>

								<FormControl>
									<FormLabel>Selecione uma ou mais cores</FormLabel>
									<CustomSelect
										placeholder='Selecione uma ou mais cores'
										variant='filled'
										isMulti
										value={colorTags.selected}
										onChange={(newValue) => {
											onColorTagsChange(newValue)
										}}
										isClearable
										options={color}
									/>
								</FormControl>

								<FormControl>
									<FormLabel>Tamanho do Grupo</FormLabel>
									<Input
										type='number'
										placeholder='Tamanho do grupo'
										{...register('groupSize')}
										_placeholder={{ color: colors.textInputPlaceholder }}
										textColor={colors.textInput}
									/>
								</FormControl>

								<FormControl>
									<FormLabel>Hora Inicial</FormLabel>
									<Input
										type='time'
										placeholder='Hora Inicial'
										{...register('initialHour')}
										_placeholder={{ color: colors.textInputPlaceholder }}
										textColor={colors.textInput}
									/>
								</FormControl>

								<FormControl>
									<FormLabel>Hora Final</FormLabel>
									<Input
										type='time'
										placeholder='Hora Final'
										{...register('finalHour')}
										_placeholder={{ color: colors.textInputPlaceholder }}
										textColor={colors.textInput}
									/>
								</FormControl>

								<FormControl>
									<FormLabel>Intervalo entre fotos (max)</FormLabel>
									<Input
										type='number'
										placeholder='Intervalo entre fotos (max)'
										{...register('maxPhotoInterval')}
										_placeholder={{ color: colors.textInputPlaceholder }}
										textColor={colors.textInput}
									/>
								</FormControl>

								<FormControl>
									<FormLabel>Intervalo entre fotógrafos (max)</FormLabel>
									<Input
										type='number'
										placeholder='Intervalo entre fotógrafos (max)'
										{...register('maxPhotographerInterval')}
										_placeholder={{ color: colors.textInputPlaceholder }}
										textColor={colors.textInput}
									/>
								</FormControl>

								<FormControl>
									<FormLabel>Selecione o usuário âncora</FormLabel>
									<CustomSelect
										placeholder='Selecione um usuário'
										variant='filled'
										isMulti={false}
										value={userId}
										onChange={(newValue) => {
											setUserId(newValue as Option<number>)
										}}
										isClearable
										options={users?.data.map((user) => ({
											value: user.id,
											label: user.name,
										}))}
									/>
								</FormControl>
							</Flex>
						</ModalBody>
						<ModalFooter mt='24px' gap='16px'>
							<Button variant='brand' type='submit' isLoading={isLoading}>
								{messages.submit}
							</Button>
							<Button onClick={onClose} variant='light'>
								{messages.close}
							</Button>
						</ModalFooter>
					</ModalContent>
				</form>
			</ModalPrimitive>
		)
	}
)

export default AutoGrouperModal
