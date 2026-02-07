import { Flex, Spinner } from '@chakra-ui/react'

export function Loading({ ...props }: ChakraFlex) {
	const navy900 = '#0b1437'
	const secondaryGray300 = '#F4F7FE'

	const storageColorMode = localStorage.getItem('chakra-ui-color-mode')

	return (
		<Flex
			w='full'
			minH='100vh'
			justifyContent='center'
			alignItems='center'
			{...props}
		>
			<Spinner
				size='xl'
				color={storageColorMode === 'light' ? navy900 : secondaryGray300}
			/>
		</Flex>
	)
}
