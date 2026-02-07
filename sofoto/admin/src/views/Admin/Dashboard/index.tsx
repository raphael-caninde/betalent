import { MdEvent, MdImage } from 'react-icons/md'

import { IconBox, MiniStatistics } from '@/components/atoms'
import teamService from '@/services/teamService'
import { Loading } from '@/views/Loading'
import { Box, Icon, SimpleGrid, useColorModeValue } from '@chakra-ui/react'

export default function Dashboard() {
	const brandColor = useColorModeValue('brand.500', 'white')
	const boxBg = useColorModeValue('secondaryGray.300', 'whiteAlpha.100')

	const { data, isLoading } = teamService.getDashboard()

	if (isLoading) {
		return <Loading minH='calc(100vh - 130px)' />
	}

	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<SimpleGrid
				columns={{ base: 1, md: 2, lg: 3, '2xl': 6 }}
				gap='20px'
				mb='20px'
			>
				<MiniStatistics
					startContent={
						<IconBox
							w='56px'
							h='56px'
							bg={boxBg}
							icon={<Icon w='32px' h='32px' as={MdEvent} color={brandColor} />}
						/>
					}
					name='Total de eventos'
					value={data?.totalEvents || 0}
				/>
				<MiniStatistics
					startContent={
						<IconBox
							w='56px'
							h='56px'
							bg={boxBg}
							icon={<Icon w='32px' h='32px' as={MdImage} color={brandColor} />}
						/>
					}
					name='Total de imagens'
					value={data?.totalImages || 0}
				/>
			</SimpleGrid>
		</Box>
	)
}
