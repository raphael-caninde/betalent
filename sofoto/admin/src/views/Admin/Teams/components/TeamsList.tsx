// Chakra imports
import React from 'react'

import Card from '@/components/atoms/Card/Card'
import CardBody from '@/components/atoms/Card/CardBody'
import { TeamModel } from '@/models'
import TablesTableRow from '@/views/Admin/Teams/components/TablesTableRow'
import {
	Table,
	Tbody,
	Th,
	Thead,
	Tr,
	useColorModeValue,
} from '@chakra-ui/react'

interface IUsersList {
	captions: Array<string>
	data?: TeamModel.List
}

const TeamsList = ({ captions, data }: IUsersList) => {
	const textColor = useColorModeValue('gray.700', 'white')

	return (
		<Card overflowX={{ sm: 'scroll', xl: 'hidden' }}>
			<CardBody>
				<Table variant='simple' color={textColor}>
					<Thead>
						<Tr my='.8rem' pl='0px' color='gray.400'>
							{captions.map((caption, idx) => {
								return (
									<Th
										color='gray.400'
										key={idx}
										pl={idx === 0 ? '68px' : '1.5rem'}
									>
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
									key={row.name}
									id={row.id}
									slug={row.slug || ''}
									name={row.name}
									teamAddress={row.teamAddress || ''}
									mainPhotographer={row.mainPhotographer || ''}
									logo={row?.logo || ''}
									physicalProduct={row.physicalProduct || false}
									instagram={row.instagram || ''}
								/>
							)
						})}
					</Tbody>
				</Table>
			</CardBody>
		</Card>
	)
}

export default TeamsList
