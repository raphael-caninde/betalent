import Card from '@/components/atoms/Card/Card'
import CardBody from '@/components/atoms/Card/CardBody'
import { PriceList } from '@/models/price.model'
import {
	Table,
	Tbody,
	Th,
	Thead,
	Tr,
	useColorModeValue,
} from '@chakra-ui/react'

import TablesRow from './TableRows'

interface IPricesList {
	captions: Array<string>
	data?: PriceList
}

const PricesList = ({ captions, data }: IPricesList) => {
	const textColor = useColorModeValue('gray.700', 'white')

	const prices = data?.at(-1)

	return (
		<Card overflowX={{ sm: 'scroll', xl: 'hidden' }}>
			<CardBody>
				<Table variant='simple' color={textColor}>
					<Thead>
						<Tr color='gray.400'>
							{captions.map((caption, idx) => {
								return (
									<Th color={textColor} key={idx}>
										{caption}
									</Th>
								)
							})}
						</Tr>
					</Thead>
					<Tbody>
						<TablesRow
							key={prices?.id}
							normalPrice={prices?.normalPrice}
							thirtyDaysPrice={prices?.thirtyDaysPrice}
							sixtyDaysPrice={prices?.sixtyDaysPrice}
							twoImagesPercentage={prices?.twoImagesPercentage}
							threeImagesPercentage={prices?.threeImagesPercentage}
							fourImagesPercentage={prices?.fourImagesPercentage}
							fiveImagesPercentage={prices?.fiveImagesPercentage}
							sixImagesPercentage={prices?.sixImagesPercentage}
						/>
					</Tbody>
				</Table>
			</CardBody>
		</Card>
	)
}

export default PricesList
