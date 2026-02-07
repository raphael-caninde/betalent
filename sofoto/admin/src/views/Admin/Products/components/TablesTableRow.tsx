import { EditIcon } from '@chakra-ui/icons'
import { Button, Flex, Td, Text, Tr, useColorModeValue } from '@chakra-ui/react'
import NiceModal from '@ebay/nice-modal-react'

import EditProduct from './EditProduct'

interface ITablesTableRow {
	id: number
	name: string
	price: number
	daysToDeliver: number
	size: string
	type: string
}

export default function TablesTableRow(props: ITablesTableRow) {
	const { id, name, price, daysToDeliver, size, type } = props
	const textColor = useColorModeValue('gray.700', 'white')

	return (
		<Tr _hover={{ cursor: 'pointer' }}>
			<Td>
				<Text
					fontSize='md'
					color={textColor}
					fontWeight='bold'
					pb='.5rem'
					textTransform='capitalize'
				>
					{id}
				</Text>
			</Td>

			<Td>
				<Text
					fontSize='md'
					color={textColor}
					fontWeight='bold'
					pb='.5rem'
					textTransform='capitalize'
				>
					{name}
				</Text>
			</Td>

			<Td>
				<Text fontSize='md' color={textColor} fontWeight='bold' pb='.5rem'>
					{price}
				</Text>
			</Td>
			<Td>{daysToDeliver}</Td>
			<Td>{size}</Td>
			<Td>{type}</Td>
			<Flex align='center' gap='16px' minWidth='100%'>
				<Button
					p='0px'
					bg='transparent'
					variant='no-hover'
					onClick={() =>
						NiceModal.show(EditProduct, {
							productId: Number(id),
							productInfo: props,
						})
					}
				>
					<EditIcon />
				</Button>
			</Flex>
		</Tr>
	)
}
