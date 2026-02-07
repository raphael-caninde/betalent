import { useNavigate } from 'react-router-dom'

import { OrderService } from '@/services'
import { navigationCreators } from '@/store/ducks/navigation'
import { useAppDispatch } from '@/store/hooks'
import { CopyIcon } from '@chakra-ui/icons'
import { Button, Flex, Td, Text, Tr, useColorModeValue } from '@chakra-ui/react'

interface ITablesTableRow {
	id: number
	status:
		| 'delivered'
		| 'paid'
		| 'refunded'
		| 'draft'
		| 'pending'
		| 'cancelled'
		| 'dispatched'
	transactionId: string
	events: Array<string>
	readyToDeliver: boolean
	imagesCode: string
	client: {
		name: string
	}
}

export default function TablesTableRow(props: ITablesTableRow) {
	const {
		id,
		transactionId,
		imagesCode,
		readyToDeliver,
		status,
		events,
		client,
	} = props
	const textColor = useColorModeValue('gray.700', 'white')

	const dispatch = useAppDispatch()
	const navigate = useNavigate()

	const { execute: copy } = OrderService.copyImages({ orderId: id })
	const copyImages = async () => {
		await copy()
	}
	const statusOrder = {
		delivered: {
			name: 'Entregue',
			color: useColorModeValue('green.500', 'green.500'),
		},
		pending: {
			name: 'Pendente',
			color: useColorModeValue('yellow.500', 'yellow.500'),
		},
		awaiting_payment: {
			name: 'Aguardando pagamento',
			color: useColorModeValue('yellow.400', 'yellow.400'),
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
		dispatched: {
			name: 'Despachado',
			color: useColorModeValue('purple.500', 'purple.500'),
		},
	}

	return (
		<Tr _hover={{ cursor: 'pointer' }}>
			<Td
				onClick={() => {
					navigate(`/vendas/${id}`)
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
					navigate(`/vendas/${id}`)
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
				>
					{transactionId}
				</Text>
			</Td>
			<Td
				onClick={() => {
					navigate(`/vendas/${id}`)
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
				{imagesCode}
				<Button
					leftIcon={<CopyIcon />}
					variant='ghost'
					onClick={() => copyImages()}
				/>
			</Td>
		</Tr>
	)
}
