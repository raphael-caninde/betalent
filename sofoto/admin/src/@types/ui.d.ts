import {
	Box,
	Button,
	Flex,
	HTMLChakraProps,
	MenuButton,
	ThemingProps,
} from '@chakra-ui/react'

export {}

declare global {
	type ChakraBox = React.ComponentProps<typeof Box>
	type ChakraButton = React.ComponentProps<typeof Button>
	type ChakraFlex = React.ComponentProps<typeof Flex>
	type ChakraMenuButton = React.ComponentProps<typeof MenuButton>
	interface CustomCardProps extends HTMLChakraProps<'div'>, ThemingProps {}
}
