import { Td, Tr } from '@chakra-ui/react'

interface ITablesTableRow {
	normalPrice: number | undefined
	thirtyDaysPrice: number | undefined
	sixtyDaysPrice: number | undefined
	twoImagesPercentage: number | undefined
	threeImagesPercentage: number | undefined
	fourImagesPercentage: number | undefined
	fiveImagesPercentage: number | undefined
	sixImagesPercentage: number | undefined
}

export default function TablesTableRow(props: ITablesTableRow) {
	const {
		normalPrice,
		thirtyDaysPrice,
		sixtyDaysPrice,
		twoImagesPercentage,
		fiveImagesPercentage,
		sixImagesPercentage,
		threeImagesPercentage,
		fourImagesPercentage,
	} = props

	return (
		<Tr _hover={{ cursor: 'pointer' }}>
			<Td>{normalPrice}</Td>
			<Td>{thirtyDaysPrice}</Td>
			<Td>{sixtyDaysPrice}</Td>
			<Td>{twoImagesPercentage ? `${twoImagesPercentage} %` : '0 %'}</Td>
			<Td>{threeImagesPercentage ? `${threeImagesPercentage} %` : '0 %'}</Td>
			<Td>{fourImagesPercentage ? `${fourImagesPercentage} %` : '0 %'}</Td>
			<Td>{fiveImagesPercentage ? `${fiveImagesPercentage} %` : '0 %'}</Td>
			<Td>{sixImagesPercentage ? `${sixImagesPercentage} %` : '0 %'}</Td>
		</Tr>
	)
}
