import { Box, Flex, Td } from '@chakra-ui/react'

interface TdOneLineProps {
	data: Array<Array<number | string>> | Array<Array<Array<number | string>>>
}

export default function TdOneLine({ data }: TdOneLineProps) {
	return (
		<Td padding='0' border='none'>
			<Flex>
				{data.map((number, index) => (
					<Box
						flex='1'
						display='flex'
						alignItems='center'
						justifyContent='center'
						py={4}
						key={index}
						bg={index % 2 === 0 ? '#E7E7E740' : ''}
						borderWidth='1px'
						borderColor='#E6E6E6'
						borderY='0px'
					>
						{number}
					</Box>
				))}
			</Flex>
		</Td>
	)
}
