import { Modal } from '@/components/organisms'
import { Formatters } from '@/helpers'
import { OrderService } from '@/services'
import { navigationCreators } from '@/store/ducks/navigation'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { CheckIcon, CloseIcon, CopyIcon } from '@chakra-ui/icons'
import {
	Button,
	Flex,
	Td,
	Text,
	Tr,
	useColorModeValue,
	useToast,
} from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

interface ITablesTableRow {
	id: number
	status: 'delivered' | 'paid' | 'refunded' | 'draft' | 'pending' | 'cancelled'
	transactionId: string
	endToEndId: string
	groupImagesCode: string
	events: Array<string>
	imagesCode: string
	client: {
		name: string
	}
	readyToDeliver: boolean
	paidAt: string
}

export default function TablesTableRow(props: ITablesTableRow) {
	const {
		id,
		transactionId,
		endToEndId,
		imagesCode,
		status,
		groupImagesCode,
		events,
		client,
		readyToDeliver,
		paidAt,
	} = props
	const textColor = useColorModeValue('gray.700', 'white')
	const navigateBlank = (url: string) => {
		window.open(url, '_blank', 'noreferrer')
	}
	const dispatch = useAppDispatch()
	const toast = useToast()

	const {
		auth: { user },
	} = useAppSelector((state) => state)
	const _user = user!

	const { execute: deliveredOrder } = OrderService.delivered({
		id: Number(id),
	})
	const { execute: cancelOrder } = OrderService.cancelOrder({
		id: Number(id),
	})
	const { execute: copy } = OrderService.copyImages({ orderId: id })
	const copyImages = async () => {
		await copy()
	}
	const copyGroupImagesCode = async () => {
		try {
			await navigator.clipboard.writeText(groupImagesCode)
			toast({
				title: 'Copiado com sucesso',
				description: 'O código de grupo de imagens foi copiado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch {
			toast({
				title: 'Erro ao copiar',
				description: 'Não foi possível copiar o código. Tente novamente.',
				status: 'error',
				duration: 4500,
				isClosable: true,
			})
		}
	}

	const copyId = async () => {
		try {
			await navigator.clipboard.writeText(endToEndId || transactionId)
			toast({
				title: 'Copiado com sucesso',
				description: 'O código de pagamento foi copiado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch {
			void NiceModal.show(Modal.Confirm, {
				title: 'Copiar códigos de pagamento',
				message: endToEndId || transactionId,
				buttonLabel: 'Copiar',
				variant: 'brand',
				onConfirm: async () => {
					try {
						await navigator.clipboard.writeText(endToEndId || transactionId)
						toast({
							title: 'Copiado com sucesso',
							description: 'O código de pagamento foi copiado com sucesso.',
							status: 'success',
							duration: 4500,
							isClosable: true,
						})
					} catch (e) {
						toast({
							title: 'Selecione e copie o código manualmente',
							description:
								'Use Ctrl+C (ou Cmd+C no Mac) para copiar o código selecionado.',
							status: 'info',
							duration: 6000,
							isClosable: true,
						})
					}
				},
			})
		}
	}

	const copyName = async () => {
		try {
			await navigator.clipboard.writeText(client.name)
			toast({
				title: 'Copiado com sucesso',
				description: 'O nome do cliente foi copiado com sucesso.',
				status: 'success',
				duration: 4500,
				isClosable: true,
			})
		} catch {
			void NiceModal.show(Modal.Confirm, {
				title: 'Copiar nome do cliente',
				message: client.name,
				buttonLabel: 'Copiar',
				variant: 'brand',
				onConfirm: async () => {
					try {
						await navigator.clipboard.writeText(client.name)
						toast({
							title: 'Copiado com sucesso',
							description: 'O nome do cliente foi copiado com sucesso.',
							status: 'success',
							duration: 4500,
							isClosable: true,
						})
					} catch (e) {
						toast({
							title: 'Selecione e copie o nome manualmente',
							description:
								'Use Ctrl+C (ou Cmd+C no Mac) para copiar o nome selecionado.',
							status: 'info',
							duration: 6000,
							isClosable: true,
						})
					}
				},
			})
		}
	}

	const statusOrder = {
		delivered: {
			name: 'Entregue',
			color: useColorModeValue('green.500', 'green.500'),
		},
		dispatched: {
			name: 'Despachado',
			color: useColorModeValue('purple.500', 'purple.500'),
		},
		pending: {
			name: 'Pendente',
			color: useColorModeValue('yellow.500', 'yellow.500'),
		},
		awaiting_payment: {
			name: 'Esperando pagamento',
			color: useColorModeValue('yellow.500', 'yellow.500'),
		},
		paid: {
			name: 'Pago',
			color: useColorModeValue('blue.500', 'blue.500'),
		},
		refunded: {
			name: 'Reembolsado',
			color: useColorModeValue('red.500', 'red.500'),
		},
		cancelled: {
			name: 'Cancelado',
			color: useColorModeValue('red.500', 'red.500'),
		},
		draft: {
			name: 'Rascunho',
			color: useColorModeValue('orange.500', 'orange.500'),
		},
	}

	return (
		<Tr _hover={{ cursor: 'pointer' }}>
			<Td
				onClick={() => {
					navigateBlank(`/vendas/${id}`)
					dispatch(
						navigationCreators.add({
							route: { name: client.name, path: `/vendas/${id}` },
							loading: true,
						})
					)
				}}
			>
				<Flex direction='column'>
					<Text fontSize='md' color={textColor} fontWeight='bold'>
						{id}
					</Text>
				</Flex>
			</Td>

			<Td
				onClick={() => {
					navigateBlank(`/vendas/${id}`)
					dispatch(
						navigationCreators.add({
							route: { name: client.name, path: `/vendas/${id}` },
							loading: true,
						})
					)
				}}
			>
				<Flex direction='column'>
					<Text fontSize='md' color={textColor} fontWeight='bold'>
						{client.name}
						<Button
							leftIcon={<CopyIcon />}
							variant='ghost'
							onClick={(e) => {
								e.stopPropagation()
								void copyName()
							}}
						/>
					</Text>
				</Flex>
			</Td>
			<Td
				onClick={() => {
					navigateBlank(`/vendas/${id}`)
					dispatch(
						navigationCreators.add({
							route: { name: client.name, path: `/vendas/${id}` },
							loading: true,
						})
					)
				}}
			>
				<Text
					fontSize='md'
					color={textColor}
					fontWeight='bold'
					pb='.5rem'
					textTransform='capitalize'
					wordBreak='break-all'
				>
					{endToEndId || transactionId}
					{(transactionId || endToEndId) && (
						<Button
							leftIcon={<CopyIcon />}
							variant='ghost'
							onClick={(e) => {
								e.stopPropagation()
								void copyId()
							}}
						/>
					)}
				</Text>
			</Td>
			<Td
				onClick={() => {
					navigateBlank(`/vendas/${id}`)
					dispatch(
						navigationCreators.add({
							route: { name: client.name, path: `/vendas/${id}` },
							loading: true,
						})
					)
				}}
			>
				<Text
					fontSize='md'
					color={readyToDeliver ? 'twitter.500' : statusOrder[status].color}
					fontWeight='bold'
					pb='.5rem'
				>
					{readyToDeliver ? 'Pronto para entrega' : statusOrder[status].name}
				</Text>
			</Td>
			<Td>
				{events.map((event, index) => (
					<Text
						fontSize='md'
						key={index}
						color={textColor}
						fontWeight='bold'
						pb='.5rem'
					>
						{event}
					</Text>
				))}
			</Td>
			<Td>
				<Text fontSize='md' color={textColor} fontWeight='bold' pb='.5rem'>
					{paidAt ? Formatters.date(paidAt, 3) : ''}
				</Text>
			</Td>
			<Td wordBreak='break-all'>
				{imagesCode}
				<Button
					leftIcon={<CopyIcon />}
					variant='ghost'
					onClick={() => copyImages()}
				/>
			</Td>
			<Td wordBreak='break-all'>
				{groupImagesCode}
				{groupImagesCode && (
					<Button
						leftIcon={<CopyIcon />}
						variant='ghost'
						onClick={() => copyGroupImagesCode()}
					/>
				)}
			</Td>

			<Td minW={312}>
				<Button
					leftIcon={<CheckIcon />}
					marginRight={3}
					onClick={() =>
						NiceModal.show(Modal.Confirm, {
							title: 'Deseja entregar esse pedido?',
							message: 'Essa ação não pode ser desfeita.',
							buttonLabel: 'Entregar',
							variant: 'brand',
							onConfirm: () => deliveredOrder(),
						})
					}
					isDisabled={!readyToDeliver}
					variant='brand'
				>
					Entregar
				</Button>
				{['admin', 'master'].includes(_user.role) && (
					<Button
						variant='solid'
						colorScheme='red'
						leftIcon={<CloseIcon />}
						onClick={() =>
							NiceModal.show(Modal.Confirm, {
								title: 'Deseja cancelar esse pedido?',
								message: 'Essa ação não pode ser desfeita.',
								buttonLabel: 'Cancelar',
								variant: 'brand',
								onConfirm: () => cancelOrder(),
							})
						}
					>
						Cancelar
					</Button>
				)}
			</Td>
		</Tr>
	)
}
