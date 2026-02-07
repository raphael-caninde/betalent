import { PatternFormat } from 'react-number-format'
import { useNavigate } from 'react-router-dom'

import { navigationCreators } from '@/store/ducks/navigation'
import { useAppDispatch } from '@/store/hooks'
import { Flex, Td, Text, Tr, useColorModeValue } from '@chakra-ui/react'

interface ITablesTableRow {
	id: number
	name: string
	email: string
	telephone: string
}

export default function TablesTableRow(props: ITablesTableRow) {
	const { id, name, email, telephone } = props
	const textColor = useColorModeValue('gray.700', 'white')

	const dispatch = useAppDispatch()
	const navigate = useNavigate()

	return (
		<Tr _hover={{ cursor: 'pointer' }}>
			<Td
				onClick={() => {
					navigate(`/clientes/${id}`)
					dispatch(
						navigationCreators.add({
							route: { name, path: `/clientes/${id}` },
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
					navigate(`/clientes/${id}`)
					dispatch(
						navigationCreators.add({
							route: { name, path: `/clientes/${id}` },
							loading: true,
						})
					)
				}}
			>
				<Flex direction='column'>
					<Text fontSize='md' color={textColor} fontWeight='bold'>
						{name}
					</Text>
				</Flex>
			</Td>
			<Td
				onClick={() => {
					navigate(`/clientes/${id}`)
					dispatch(
						navigationCreators.add({
							route: { name, path: `/clientes/${id}` },
							loading: true,
						})
					)
				}}
			>
				<Text fontSize='md' color={textColor} fontWeight='bold' pb='.5rem'>
					{email}
				</Text>
			</Td>
			<Td>
				<Text fontSize='md' color={textColor} fontWeight='bold' pb='.5rem'>
					<PatternFormat
						value={telephone}
						readOnly
						style={{ fontWeight: 'bold' }}
						format='(##) #####-####'
					/>
				</Text>
			</Td>
		</Tr>
	)
}
