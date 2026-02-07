import Card from '@/components/atoms/Card/Card'
import CardBody from '@/components/atoms/Card/CardBody'
import { ClientModel } from '@/models'
import {
	Table,
	Tbody,
	Th,
	Thead,
	Tr,
	useColorModeValue,
} from '@chakra-ui/react'

import TablesTableRow from './TablesTableRow'

interface IOrdersList {
	captions: Array<string>
	data?: ClientModel.ListOrders
}

const OrdersList = ({ captions, data }: IOrdersList) => {
	const textColor = useColorModeValue('gray.700', 'white')

	return (
		<Card overflowX={{ sm: 'scroll', xl: 'hidden' }}>
			<CardBody>
				<Table variant='simple' color={textColor}>
					<Thead>
						<Tr color='gray.400'>
							{captions.map((caption, idx) => {
								return (
									<Th color='gray.400' key={idx}>
										{caption}
									</Th>
								)
							})}
						</Tr>
					</Thead>
					<Tbody>
						{data?.data?.map((row) => {
							return (
								<TablesTableRow
									key={row.id}
									id={row.id}
									events={row.events}
									status={row.status}
									readyToDeliver={row.readyToDeliver}
									imagesCode={row.images.map((image) => image.code).join(',')}
									transactionId={row.transactionId}
									client={row.client}
								/>
							)
						})}
					</Tbody>
				</Table>
			</CardBody>
		</Card>
	)
}

export default OrdersList
