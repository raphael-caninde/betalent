import { Box, SimpleGrid } from '@chakra-ui/react'

import ComplexTable from './components/ComplexTable'
import DevelopmentTable from './components/DevelopmentTable'
import tableDataComplex from './variables/tableDataComplex'
import tableDataDevelopment from './variables/tableDataDevelopment'

export default function DataTables() {
	return (
		<Box pt={{ base: '130px', md: '80px', xl: '80px' }}>
			<SimpleGrid
				mb='20px'
				columns={{ sm: 1, md: 2 }}
				spacing={{ base: '20px', xl: '20px' }}
			>
				<DevelopmentTable tableData={tableDataDevelopment} />
				<ComplexTable tableData={tableDataComplex} />
			</SimpleGrid>
		</Box>
	)
}
