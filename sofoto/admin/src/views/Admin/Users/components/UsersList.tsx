// Chakra imports
import React from 'react'

import Card from '@/components/atoms/Card/Card'
import CardBody from '@/components/atoms/Card/CardBody'
import { UserModel } from '@/models'
import TablesTableRow from '@/views/Admin/Users/components/TablesTableRow'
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
	data?: UserModel.List
}

const UsersList = ({ captions, data }: IUsersList) => {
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
									logo={row.profilePicture}
									name={row.name}
									email={row.email}
									uploads={row.uploads}
									role={row.role}
									isActive={row.isActive}
									camera={row.camera}
								/>
							)
						})}
					</Tbody>
				</Table>
			</CardBody>
		</Card>
	)
}

export default UsersList
