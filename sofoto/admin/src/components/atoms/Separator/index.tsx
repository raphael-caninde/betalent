import { Flex } from '@chakra-ui/react'

const Horizontal = ({ ...rest }: ChakraFlex) => {
	return <Flex h='1px' w='100%' bg='rgba(135, 140, 189, 0.3)' {...rest} />
}

const Vertical = ({ ...rest }: ChakraFlex) => {
	return <Flex w='1px' bg='rgba(135, 140, 189, 0.3)' {...rest} />
}

const Separator = { Horizontal, Vertical }

export default Separator
