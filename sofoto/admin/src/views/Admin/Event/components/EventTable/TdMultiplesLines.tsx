import { Box, Flex, Td } from '@chakra-ui/react'

interface TdMultiplesLines {
	data: Array<Array<number | string>> | Array<Array<Array<number | string>>>
}

export default function TdMultiplesLines({ data }: TdMultiplesLines) {
	return (
		<Td padding='0' border='none'>
			{data?.map((lineData, index) => (
				<Flex key={index}>
					{lineData?.map((number, index2) => (
						<Box
							flex='1'
							display='flex'
							alignItems='center'
							justifyContent='center'
							py={4}
							key={index2}
							bg={index2 % 2 === 0 ? '#E7E7E740' : ''}
							borderWidth='1px'
							borderColor='#E6E6E6'
							borderY='0'
						>
							{number}
						</Box>
					))}
				</Flex>
			))}
		</Td>
	)
}
