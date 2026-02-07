import { Flex, Td, Text, Tr, useColorModeValue } from '@chakra-ui/react'

interface ITablesTableRow {
	id: number
	title: string
	occurredAt: string
}

export default function TablesTableRow(props: ITablesTableRow) {
	const { id, title, occurredAt } = props
	const textColor = useColorModeValue('gray.700', 'white')
	const navigateBlank = (url: string) => {
		window.open(url, '_blank', 'noreferrer')
	}

	return (
		<Tr _hover={{ cursor: 'pointer' }}>
			<Td
				onClick={() => {
					navigateBlank(`/fast-grouper/${id}`)
				}}
			>
				<Flex direction='column'>
					<Text fontSize='md' color={textColor} fontWeight='bold'>
						{title}
					</Text>
				</Flex>
			</Td>
			<Td
				onClick={() => {
					navigateBlank(`/fast-grouper/${id}`)
				}}
			>
				<Flex direction='column'>
					<Text fontSize='md' color={textColor} fontWeight='bold'>
						{occurredAt}
					</Text>
				</Flex>
			</Td>
		</Tr>
	)
}
