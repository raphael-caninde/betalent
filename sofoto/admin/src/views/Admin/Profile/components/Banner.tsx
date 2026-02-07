import { CustomCard } from '@/components/atoms'
import { Avatar, Box, Flex, Text, useColorModeValue } from '@chakra-ui/react'

interface BannerProps extends CustomCardProps {
	banner: string
	avatar?: string
	name: string
	// job: string
	uploads: number
	sells: number
}

export default function Banner({
	banner,
	avatar,
	name,
	uploads,
	sells,
	...rest
}: BannerProps) {
	const textColorPrimary = useColorModeValue('secondaryGray.900', 'white')
	const textColorSecondary = 'gray.400'
	const avatarColor = useColorModeValue('#1a1f7c', '#638cfe')
	const borderColor = useColorModeValue(
		'white !important',
		'#111C44 !important'
	)

	return (
		<CustomCard mb={{ base: '0px', lg: '20px' }} alignItems='center' {...rest}>
			<Box
				bg={`url(${banner})`}
				bgSize='cover'
				borderRadius='16px'
				h='131px'
				w='100%'
			/>
			<Avatar
				src={avatar}
				h='87px'
				w='87px'
				mt='-43px'
				border='4px solid'
				borderColor={borderColor}
				size='sm'
				bg={avatarColor}
			/>
			<Text color={textColorPrimary} fontWeight='bold' fontSize='xl' mt='10px'>
				{name}
			</Text>

			<Flex w='max-content' mx='auto' mt='26px'>
				<Flex
					mx='auto'
					w={{ base: '90px', md: '104px' }}
					alignItems='center'
					flexDirection='column'
				>
					<Text
						color={textColorPrimary}
						fontSize={{ base: 'xl', md: '2xl' }}
						fontWeight='700'
					>
						{uploads}
					</Text>
					<Text color={textColorSecondary} fontSize='sm' fontWeight='400'>
						Uploads
					</Text>
				</Flex>
				<Flex
					mx='auto'
					w={{ base: '90px', md: '104px' }}
					alignItems='center'
					flexDirection='column'
				>
					<Text
						color={textColorPrimary}
						fontSize={{ base: 'xl', md: '2xl' }}
						fontWeight='700'
					>
						{sells}
					</Text>
					<Text color={textColorSecondary} fontSize='sm' fontWeight='400'>
						Vendas
					</Text>
				</Flex>
			</Flex>
		</CustomCard>
	)
}
