import { Flex } from '@chakra-ui/react'

type IconBoxProps = ChakraFlex & { icon: JSX.Element }

export default function IconBox({ icon, ...rest }: IconBoxProps) {
	return (
		<Flex
			alignItems='center'
			justifyContent='center'
			borderRadius='50%'
			{...rest}
		>
			{icon}
		</Flex>
	)
}
