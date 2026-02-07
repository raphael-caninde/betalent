import { RiArrowUpSFill } from 'react-icons/ri'

import { CustomCard, BarChart } from '@/components/atoms'
import {
	barChartDataDailyTraffic,
	barChartOptionsDailyTraffic,
} from '@/helpers/chart'
import { Box, Flex, Icon, Text, useColorModeValue } from '@chakra-ui/react'

export default function DailyTraffic({ ...rest }: CustomCardProps) {
	const textColor = useColorModeValue('secondaryGray.900', 'white')

	return (
		<CustomCard alignItems='center' flexDirection='column' w='100%' {...rest}>
			<Flex
				wrap='wrap'
				justify='space-between'
				align='start'
				px='10px'
				pt='5px'
				w='100%'
			>
				<Flex flexDirection='column' align='start' me='20px'>
					<Flex w='100%'>
						<Text
							me='auto'
							color='secondaryGray.600'
							fontSize='sm'
							fontWeight='500'
						>
							Daily Traffic
						</Text>
					</Flex>

					<Flex align='end'>
						<Text
							color={textColor}
							fontSize='34px'
							fontWeight='700'
							lineHeight='100%'
						>
							2.579
						</Text>
						<Text
							ms='6px'
							color='secondaryGray.600'
							fontSize='sm'
							fontWeight='500'
						>
							Visitors
						</Text>
					</Flex>
				</Flex>

				<Flex align='center'>
					<Icon as={RiArrowUpSFill} color='green.500' />
					<Text color='green.500' fontSize='sm' fontWeight='700'>
						+2.45%
					</Text>
				</Flex>
			</Flex>

			<Box h='240px' mt='auto'>
				<BarChart
					chartData={barChartDataDailyTraffic}
					chartOptions={barChartOptionsDailyTraffic}
				/>
			</Box>
		</CustomCard>
	)
}
