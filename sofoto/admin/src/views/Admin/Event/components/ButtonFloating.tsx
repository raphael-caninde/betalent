import { groupCreators } from '@/store/ducks/group'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { CheckIcon, CloseIcon } from '@chakra-ui/icons'
import { Button, Flex, Text } from '@chakra-ui/react'
import { useColorModeValue } from '@chakra-ui/system'

interface ButtonFloatingProps {
	complementaryText: string
	onComplete: CallableFunction
}

export default function ButtonFloating({
	complementaryText,
	onComplete,
}: ButtonFloatingProps) {
	const dispatch = useAppDispatch()
	const {
		group: { items: groupedItems },
	} = useAppSelector((state) => state)

	const floatingBoxBg = useColorModeValue('#F2EFFF', 'brand.900')
	const floatingShadow = useColorModeValue(
		'0px 18px 40px rgba(112, 144, 176, 0.12)',
		'unset'
	)

	return (
		<Flex
			bg={floatingBoxBg}
			position='fixed'
			bottom='30px'
			right='80px'
			px='18px'
			py='10px'
			borderRadius='32px'
			alignItems='center'
			gap='8px'
			paddingBottom='18px'
			paddingTop='18px'
			boxShadow={floatingShadow}
		>
			<Text fontWeight='500' fontSize='18px'>
				{groupedItems.length}{' '}
				{groupedItems.length > 1
					? `imagens selecionadas ${complementaryText}`
					: `imagem selecionada ${complementaryText}`}
			</Text>

			<Button
				borderRadius='8px'
				p='0px'
				bg='transparent'
				onClick={() => dispatch(groupCreators.reset())}
			>
				<CloseIcon width={12} />
			</Button>
			<Button
				borderRadius='8px'
				p='0px'
				bg='transparent'
				onClick={() => onComplete()}
				isDisabled={groupedItems.length < 2}
			>
				<CheckIcon width={12} />
			</Button>
		</Flex>
	)
}
