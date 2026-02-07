import { CustomCard } from '@/components/atoms'
import { Flex, Link, useColorModeValue } from '@chakra-ui/react'

interface ItemsDividedProps {
	items: Array<{
		title: string
		subtitle: string
		titleLink?: string
		subtitleLink?: string
	}>
}

export default function ItemsDivided({ items }: ItemsDividedProps) {
	const cardColor = useColorModeValue('white', 'navy.700')
	const cardShadow = useColorModeValue(
		'0px 18px 40px rgba(112, 144, 176, 0.12)',
		'unset'
	)
	const textColorPrimary = useColorModeValue('secondaryGray.900', 'white')
	const textColorSecondary = 'gray.400'

	if (items.length === 0) {
		return <></>
	}

	return (
		<CustomCard
			bg={cardColor}
			maxW='max-content'
			flexDirection={{ base: 'column', md: 'row' }}
			alignItems='center'
			justifyContent='center'
			boxShadow={cardShadow}
			w='100%'
			p={{ base: '15px', md: '24px' }}
			px='30px'
			mt='32px'
			mx='auto'
			className='item-divided'
		>
			{items.map(({ title, subtitle, titleLink, subtitleLink }, position) => {
				const isLastItem = position === items.length - 1
				const isFirstItem = position === 0

				return (
					<Flex
						minW={{ base: 'full', md: 'inherit' }}
						key={`${title}-${subtitle}`}
						alignItems='center'
						justifyContent='center'
						direction='column'
						borderRight={{
							base: 'none',
							md: isLastItem ? undefined : '1px solid rgba(135, 140, 189, 0.3)',
						}}
						pr={{ base: 'none', md: isFirstItem ? '30px' : undefined }}
						px={{
							base: 'none',
							md: isFirstItem || isLastItem ? undefined : '30px',
						}}
						pl={{ base: 'none', md: isLastItem ? '30px' : undefined }}
						// MOBILE
						borderBottom={{
							base: isLastItem
								? undefined
								: '1px solid rgba(135, 140, 189, 0.3)',
							md: 'none',
						}}
						pb={{ base: isFirstItem ? '16px' : undefined, md: '0' }}
						py={{
							base: isFirstItem || isLastItem ? undefined : '16px',
							md: '0',
						}}
						pt={{ base: isLastItem ? '16px' : undefined, md: '0' }}
					>
						<Link
							href={titleLink || '#'}
							color={textColorPrimary}
							fontSize={{ base: 'xl', md: '2xl' }}
							cursor={titleLink ? 'pointer' : 'none'}
							pointerEvents={!titleLink ? 'none' : 'auto'}
							fontWeight='700'
						>
							{title}
						</Link>
						<Link
							href={subtitleLink || '#'}
							color={textColorSecondary}
							cursor={subtitleLink ? 'pointer' : 'none'}
							pointerEvents={!subtitleLink ? 'none' : 'auto'}
							fontSize='sm'
							fontWeight='400'
						>
							{subtitle}
						</Link>
					</Flex>
				)
			})}
		</CustomCard>
	)
}
