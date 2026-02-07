import {
	Flex,
	FormLabel,
	Switch,
	Text,
	useColorModeValue,
} from '@chakra-ui/react'

type SwitchFieldProps = ChakraBox & {
	id: string
	label?: string
	isChecked?: boolean
	onChange?: () => void
	desc?: string
	textWidth?: string | number
	reversed?: boolean
}

export default function SwitchField({
	id,
	label,
	isChecked,
	onChange,
	desc,
	textWidth,
	reversed,
}: SwitchFieldProps) {
	const textColorPrimary = useColorModeValue('secondaryGray.900', 'white')

	return (
		<>
			{reversed ? (
				<Flex align='center' borderRadius='16px'>
					{isChecked && onChange ? (
						<Switch
							isChecked={isChecked}
							id={id}
							colorScheme='brandScheme'
							size='md'
							onChange={onChange}
						/>
					) : (
						<Switch
							id={id}
							colorScheme='brandScheme'
							size='md'
							onChange={onChange}
							isChecked={isChecked}
						/>
					)}
					<FormLabel
						ms='15px'
						htmlFor={id}
						_hover={{ cursor: 'pointer' }}
						flexDirection='column'
						mb='0px'
						maxW={textWidth || '75%'}
					>
						<Text color={textColorPrimary} fontSize='md' fontWeight='500'>
							{label}
						</Text>
						<Text color='secondaryGray.600' fontSize='md'>
							{desc}
						</Text>
					</FormLabel>
				</Flex>
			) : (
				<Flex justify='space-between' align='center' borderRadius='16px'>
					<FormLabel
						htmlFor={id}
						_hover={{ cursor: 'pointer' }}
						flexDirection='column'
						maxW={textWidth || '75%'}
					>
						<Text color={textColorPrimary} fontSize='md' fontWeight='500'>
							{label}
						</Text>
						<Text color='secondaryGray.600' fontSize='md'>
							{desc}
						</Text>
					</FormLabel>
					{isChecked && onChange ? (
						<Switch
							isChecked={isChecked}
							id={id}
							variant='main'
							colorScheme='brandScheme'
							size='md'
							onChange={onChange}
						/>
					) : (
						<Switch
							isChecked={isChecked}
							id={id}
							variant='main'
							colorScheme='brandScheme'
							size='md'
							onChange={onChange}
						/>
					)}
				</Flex>
			)}
		</>
	)
}
