import React, {
	FocusEvent,
	KeyboardEventHandler,
	SetStateAction,
	useEffect,
	useState,
} from 'react'
import { useForm } from 'react-hook-form'
import { NumericFormat, PatternFormat } from 'react-number-format'

import { CustomCreatableSelect, CustomSelect } from '@/components/atoms'
import { teamRepository } from '@/repositories'
import productRepository from '@/repositories/productRepository'
import { OrderSchema } from '@/schemas'
import { OrderService, filtersService } from '@/services'
import { useAppSelector } from '@/store/hooks'
import {
	Button,
	Flex,
	FormControl,
	FormErrorMessage,
	FormLabel,
	Input,
	InputGroup,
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
	title: 'Criar pedido',
	eventId: 'Evento',
	eventIdPlaceholder: 'Selecione um evento',
	email: 'Email',
	emailPlaceholder: 'Email do usuário',
	name: 'Nome',
	namePlaceholder: 'Nome do usuário',
	telephone: 'Telefone',
	telephonePlaceholder: 'Telefone do usuário',
	images: 'Imagens',
	imagesPlaceholder: 'Códigos das imagens',
	value: 'Valor',
	valuePlaceholder: 'R$ 0,00',
	close: 'Fechar',
}

const productsTypes = [
	{ label: 'Físico', value: 'physical' },
	{ label: 'Digital', value: 'digital' },
	{ label: 'Fotos', value: 'images' },
]

const createOption = (label: string) => ({
	label,
	value: label,
})

interface Option {
	readonly label: string
	readonly value: string
}

const CreateOrder = NiceModal.create(() => {
	const modal = useModal()

	const {
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!

	const { execute: createNewOrder, isLoading } = OrderService.createOrder()
	const { execute: verify } = OrderService.verify()
	const { data: products } = productRepository.useListProductsQuery({
		page: 1,
		perPage: '1000000',
		search: '',
	})

	const [inputValue, setInputValue] = useState('')
	const [valueInput, setValueInput] = useState<ReadonlyArray<Option>>([])
	const [inputProductValue, setInputProductValue] = useState('')
	const [productValueInput, setProductValueInput] = useState<
		ReadonlyArray<Option>
	>([])
	const [eventIdSelected, setEventIdSelected] = useState({
		label: '',
		value: '',
	})
	const [typeSelected, setTypeSelected] = useState({
		label: '',
		value: '',
	})
	const [isName, setIsName] = useState(false)
	const [isTelephone, setIsTelephone] = useState(false)
	const [teamListOptions, setTeamListOptions] =
		useState<Array<{ label: string; value: string | number }>>()

	const [getTeamList, { data: dataTeams, isSuccess: isSuccessTeams }] =
		teamRepository.useGetTeamsListMutation()

	const {
		handleSubmit,
		register,
		formState: { errors },
		setValue,
		reset,
		watch,
	} = useForm<{
		images: Array<string>
		products?: Array<string>
		type: 'physical' | 'digital' | 'images'
		value: string
		email: string
		name: string
		telephone: string
		eventId: string
		teamId: string
	}>({
		resolver: yupResolver(OrderSchema.create),
		mode: 'all',
	})

	const typeProducts = watch('type')
	const telephoneValue = watch('telephone')
	const teamValue = watch('teamId')

	const { data: events } = filtersService.listEvents({
		teamId:
			_user.role === 'master'
				? Number(teamValue) || _user.team.id
				: _user.team.id,
	})

	async function onClose() {
		reset()
		setValueInput([])
		setEventIdSelected({
			label: '',
			value: '',
		})
		setProductValueInput([])
		await modal.hide()
		modal.remove()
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
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isSuccessTeams])

	useEffect(() => {
		if (valueInput.length > 0) {
			const images = valueInput.map((value) => value.value)

			setValue('images', images)
		}
	}, [setValue, valueInput])

	async function verifyEmail(event: FocusEvent<HTMLInputElement>) {
		const { name, telephone } = await verify({
			email: event.target.value,
		})

		if (name) {
			setValue('name', name)
		} else {
			setValue('name', '')
			setIsName(true)
		}

		if (telephone) {
			setValue('telephone', telephone)
		} else {
			setValue('telephone', '')
			setIsTelephone(true)
		}
	}

	const onSubmit = handleSubmit(async (data) => {
		const productsList = data?.products
			? [{ productId: data?.products[0] || '', imageCode: data.images[0] }]
			: []

		await createNewOrder(
			{
				email: data.email,
				eventId: data.eventId,
				images: data.images,
				value: data.value,
				name: data.name,
				telephone: data.telephone,
				type: data.type,
				products: productsList,
				teamId: _user.role === 'master' ? Number(data.teamId) : _user.team.id,
			},
			() => {
				reset()
				setValueInput([])
				setEventIdSelected({
					label: '',
					value: '',
				})
				setProductValueInput([])

				void onClose()
			}
		)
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

	const handleKeyDown: KeyboardEventHandler = (event) => {
		if (inputValue) {
			let words

			switch (event.key) {
				case 'Enter':
				case ',':
				case ' ':
				case 'Tab':
					words = inputValue.split(' ')

					for (const word of words) {
						if (word) {
							setValueInput((prev) => [...prev, createOption(word)])
						}
					}
					setInputValue('')
					event.preventDefault()
					break
				default:
					break
			}
		}

		if (productValueInput) {
			let words

			switch (event.key) {
				case 'Enter':
				case ',':
				case ' ':
				case 'Tab':
					words = inputProductValue.split(' ')
					for (const word of words) {
						if (word) {
							setProductValueInput((prev) => [...prev, createOption(word)])
						}
					}
					setInputProductValue('')
					event.preventDefault()
					break
				default:
					break
			}
		}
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
							{_user.role === 'master' &&
								teamListOptions &&
								teamListOptions?.length > 0 && (
									<FormControl isInvalid={!!errors.value}>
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
										<FormErrorMessage>{errors.value?.message}</FormErrorMessage>
									</FormControl>
								)}

							<FormControl isInvalid={!!errors.eventId}>
								<FormLabel>Tipo de produto</FormLabel>
								<CustomSelect
									variant='filled'
									value={typeSelected}
									isOrder
									onChange={(newValue) => {
										setValue(
											'type',
											(
												newValue as {
													label: string
													value: 'physical' | 'digital' | 'images'
												}
											).value
										)

										setTypeSelected({
											label: (newValue as { label: string; value: string })
												.label,
											value: (newValue as { label: string; value: string })
												.value,
										})
									}}
									options={productsTypes}
								/>
							</FormControl>

							<FormControl isInvalid={!!errors.eventId}>
								<FormLabel>{messages.eventId}</FormLabel>
								<CustomSelect
									variant='filled'
									value={eventIdSelected}
									isOrder
									onChange={(newValue) => {
										setValue(
											'eventId',
											(newValue as { label: string; value: string }).value
										)
										setEventIdSelected({
											label: (newValue as { label: string; value: string })
												.label,
											value: (newValue as { label: string; value: string })
												.value,
										})
									}}
									options={events?.map((event) => {
										return { label: event.title, value: event.id }
									})}
								/>
								<FormErrorMessage>{errors.eventId?.message}</FormErrorMessage>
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
									onBlur={verifyEmail}
								/>
								<FormErrorMessage>{errors.email?.message}</FormErrorMessage>
							</FormControl>
							{isName && (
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
							)}
							{isTelephone && (
								<FormControl isInvalid={!!errors.telephone}>
									<FormLabel>{messages.telephone}</FormLabel>
									<PatternFormat
										placeholder={messages.telephonePlaceholder}
										style={{ ...input }}
										format='(##) #####-####'
										onChange={(values) =>
											setValue('telephone', values.target.value)
										}
										value={telephoneValue}
									/>
									<FormErrorMessage>
										{errors.telephone?.message}
									</FormErrorMessage>
								</FormControl>
							)}
							<FormControl isInvalid={!!errors.images}>
								<FormLabel>{messages.images}</FormLabel>
								<CustomCreatableSelect
									inputValue={inputValue}
									onChange={(newValue) =>
										setValueInput(
											newValue as SetStateAction<ReadonlyArray<Option>>
										)
									}
									onInputChange={(newValue) => setInputValue(newValue)}
									value={valueInput}
									onKeyDown={handleKeyDown}
									placeholder='Digite o código da imagem e aperte enter...'
								/>
								<FormErrorMessage>{errors.images?.message}</FormErrorMessage>
							</FormControl>

							{typeProducts === 'physical' && (
								<FormControl isInvalid={!!errors.eventId}>
									<FormLabel>Produto</FormLabel>
									<CustomSelect
										variant='filled'
										value={productValueInput}
										isOrder
										placeholder='Selecione o produto'
										onChange={(newValue) => {
											setValue('products', [
												(newValue as { label: string; value: string }).value,
											])
											setProductValueInput([
												{
													label: (newValue as Option).label,
													value: (newValue as Option).value,
												},
											])
										}}
										options={products?.data.map((product) => {
											return {
												label: `${product.name} ${
													product.size ? `- ${product.size}` : ''
												}`,
												value: product.id,
											}
										})}
									/>
									<FormErrorMessage>{errors.eventId?.message}</FormErrorMessage>
								</FormControl>
							)}

							<FormControl isInvalid={!!errors.value}>
								<FormLabel>{messages.value}</FormLabel>
								<InputGroup>
									<NumericFormat
										placeholder={messages.valuePlaceholder}
										thousandSeparator='.'
										decimalSeparator=','
										prefix='R$ '
										fixedDecimalScale
										decimalScale={2}
										allowNegative={false}
										{...register('value')}
										style={{ ...input }}
										onValueChange={(values) =>
											setValue('value', values.value as unknown as string)
										}
									/>
								</InputGroup>
								<FormErrorMessage>{errors.value?.message}</FormErrorMessage>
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

export default CreateOrder
