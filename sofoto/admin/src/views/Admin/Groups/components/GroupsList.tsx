import Card from '@/components/atoms/Card/Card'
import CardBody from '@/components/atoms/Card/CardBody'
import { ImageGroupModel } from '@/models'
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
	data?: ImageGroupModel.ListResponse
}

const GroupsList = ({ captions, data }: IOrdersList) => {
	const textColor = useColorModeValue('gray.700', 'white')

	return (
		<Card overflowX={{ sm: 'scroll', xl: 'hidden' }}>
			<CardBody>
				<Table variant='simple' color={textColor}>
					<Thead>
						<Tr color='gray.400'>
							{captions.map((caption, idx) => {
								return (
									<Th color='gray.400' key={idx} textAlign='center'>
										{caption}
									</Th>
								)
							})}
						</Tr>
					</Thead>
					<Tbody>
						{data?.data.map((row) => {
							return (
								<TablesTableRow
									key={row.group}
									id={row.groupId}
									images={row.images}
									imagesId={row.imagesId}
									eventId={row.eventId}
									group={row.group}
									divergentTags={row.divergentTag}
								/>
							)
						})}
					</Tbody>
				</Table>
			</CardBody>
		</Card>
	)
}

export default GroupsList
