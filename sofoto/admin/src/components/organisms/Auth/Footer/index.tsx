import { COMPANY_NAME } from '@/constants/appConfig'
import { Flex, Text, useColorModeValue } from '@chakra-ui/react'

export default function AuthFooter() {
	const textColor = useColorModeValue('gray.400', 'white')

	return (
		<Flex
			zIndex='3'
			flexDirection='row'
			alignItems='center'
			justifyContent='center'
			px={{ base: '30px', md: '0px' }}
			pb='30px'
		>
			<Text color={textColor} mb={{ base: '20px', lg: '0px' }}>
				&copy; {new Date().getFullYear()}
				<Text as='span' fontWeight='500' ms='4px'>
					{COMPANY_NAME}. Todos os direitos reservados.
				</Text>
			</Text>
		</Flex>
	)
}
