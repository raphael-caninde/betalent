// Chakra imports
import React from 'react'

import Card from '@/components/atoms/Card/Card'
import CardBody from '@/components/atoms/Card/CardBody'
import { TagModel } from '@/models'
import TablesTableRow from '@/views/Admin/Tags/components/TablesTableRow'
import {
	Table,
	Tbody,
	Th,
	Thead,
	Tr,
	useColorModeValue,
} from '@chakra-ui/react'

interface ITagsList {
	captions: Array<string>
	data?: TagModel.List
}

const TagsList = ({ captions, data }: ITagsList) => {
	const textColor = useColorModeValue('gray.700', 'white')

	return (
		<Card overflowX={{ sm: 'scroll', xl: 'hidden' }}>
			<CardBody>
				<Table variant='simple' color={textColor}>
					<Thead>
						<Tr my='.8rem' pl='0px' color='gray.400'>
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
									title={row.title}
									type={row.type}
									team={{ name: row.teamName, id: Number(row.teamId) }}
									uploads={row.uploads}
									parent={row.parent}
								/>
							)
						})}
					</Tbody>
				</Table>
			</CardBody>
		</Card>
	)
}

export default TagsList
