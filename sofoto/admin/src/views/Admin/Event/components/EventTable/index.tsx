import { useEffect, useState } from 'react'

import { EventsReportDataTable } from '@/models/eventsReport.model'
import eventsReportRepository from '@/repositories/eventsReport'
import {
	Box,
	Flex,
	Table,
	TableContainer,
	Tbody,
	Td,
	Th,
	Thead,
	Tr,
} from '@chakra-ui/react'

import { formatEventsReportData } from './formatEventsReportData'
import StickyColumn from './StickyColumn'
import TdMultiplesLines from './TdMultiplesLines'
import TdOneLine from './TdOneLine'

export interface Tag {
	value: number
	label: string
}

interface EventTableProps {
	id: number
	generic: Array<Tag>
}

export default function EventTable({ id, generic }: EventTableProps) {
	const { data: eventReportData, isSuccess } =
		eventsReportRepository.useListQuery({
			id: Number(id),
		})
	const [data, setData] = useState<EventsReportDataTable>()

	useEffect(() => {
		if (isSuccess && eventReportData.length > 0) {
			const res = formatEventsReportData(eventReportData, generic)

			setData(res)
		}
	}, [isSuccess, eventReportData, generic])

	return (
		<TableContainer
			background='white'
			borderRadius='xl'
			overflowX='auto'
			scrollSnapType='x mandatory'
		>
			{data && (
				<Table variant='simple' overflow='scroll'>
					<Thead background='#101C44'>
						<Tr>
							<Th
								minW='100px'
								colSpan={2}
								textAlign='center'
								position='sticky'
								left='0'
								zIndex='10'
								bg='#101C44'
							/>
							{data.genericList.map((genericTag) => (
								<Th
									color='white'
									key={genericTag}
									minW='150px'
									maxW='150px'
									textAlign='center'
									whiteSpace='normal'
									px='0px'
									scrollSnapAlign='end'
								>
									{genericTag}
								</Th>
							))}
						</Tr>
					</Thead>

					<Tbody>
						<Tr>
							<StickyColumn colSpan={2} left='0' bg='#FFFFFF' />

							{data?.genericList?.map((key) => (
								<Td whiteSpace='normal' px='0' py='0' key={key}>
									<Flex>
										{data?.creators?.map((creator, index) => (
											<Box
												key={index}
												bg={index % 2 === 0 ? '#E7E7E740' : ''}
												flex='1'
												display='flex'
												alignItems='center'
												justifyContent='center'
												py={4}
												sx={{
													writingMode: 'vertical-lr',
													transform: 'rotate(180deg)',
													borderCollapse: 'collapse',
													borderWidth: '0.5px',
													borderColor: '#E6E6E6',
													borderY: '0px',
												}}
											>
												{creator}
											</Box>
										))}
									</Flex>
								</Td>
							))}
						</Tr>

						{data?.tagName?.map(
							({ tag, data: dataLine, hasSecondaryTags, secondary, color }) => (
								<Tr bg={color} key={tag}>
									<StickyColumn
										left='0'
										bg={color}
										padding='0'
										fontWeight='semibold'
										fontSize='sm'
										border='none'
										whiteSpace='break-spaces'
									>
										{tag}
									</StickyColumn>

									{secondary?.length === 0 ? (
										<StickyColumn
											left='100px'
											bg={color}
											borderLeft='0'
											borderRight='1px'
											borderColor='#E6E6E6'
											borderY='0'
										/>
									) : (
										<StickyColumn
											bg={color}
											padding='0'
											px={2}
											left='100px'
											fontWeight='semibold'
											fontSize='sm'
											borderLeft='0px'
											borderRight='1px'
											borderColor='#E6E6E6'
											borderY='0px'
										>
											<Flex sx={{ flexDirection: 'column' }}>
												{secondary.map((item, key) => (
													<Box
														key={key}
														flex='1'
														paddingBottom='16px'
														paddingTop='16px'
													>
														{item}
													</Box>
												))}
											</Flex>
										</StickyColumn>
									)}

									{!hasSecondaryTags &&
										dataLine?.map((line) => <TdOneLine data={line} />)}

									{hasSecondaryTags &&
										dataLine?.map((line) => <TdMultiplesLines data={line} />)}
								</Tr>
							)
						)}
					</Tbody>
				</Table>
			)}
		</TableContainer>
	)
}
