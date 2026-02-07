import { Separator } from '@/atoms'
import { COMPANY_NAME } from '@/constants/appConfig'
import { Flex, Text, useColorModeValue } from '@chakra-ui/react'

export function SidebarBrand() {
	const logoColor = useColorModeValue('navy.700', 'white')

	return (
		<Flex alignItems='center' flexDirection='column'>
			<Text color={logoColor} mb='25px' fontSize='2xl' fontWeight='500'>
				{COMPANY_NAME}
			</Text>
			<Separator.Horizontal mb='20px' />
		</Flex>
	)
}

export default SidebarBrand
