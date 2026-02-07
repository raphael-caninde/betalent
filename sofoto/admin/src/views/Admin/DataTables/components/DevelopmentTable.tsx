import * as React from 'react'

import { CustomCard, Icons } from '@/components/atoms'
import {
	Box,
	Flex,
	Progress,
	Table,
	Tbody,
	Td,
	Text,
	Th,
	Thead,
	Tr,
	useColorModeValue,
} from '@chakra-ui/react'
import {
	createColumnHelper,
	flexRender,
	getCoreRowModel,
	getSortedRowModel,
	SortingState,
	useReactTable,
} from '@tanstack/react-table'

export interface DevelopmentTableRow {
	name: string
	tech: Array<string>
	date: string
	progress: number
}

const columnHelper = createColumnHelper<DevelopmentTableRow>()

function getColumns(iconColor: string, textColor: string) {
	return [
		columnHelper.accessor('name', {
			id: 'name',
			header: () => (
				<Text
					justifyContent='space-between'
					align='center'
					fontSize={{ sm: '10px', lg: '12px' }}
					color='gray.400'
				>
					NAME
				</Text>
			),
			cell: (info) => (
				<Flex align='center'>
					<Text color={textColor} fontSize='sm' fontWeight='700'>
						{info.getValue()}
					</Text>
				</Flex>
			),
		}),
		columnHelper.accessor('tech', {
			id: 'tech',
			header: () => (
				<Text
					justifyContent='space-between'
					align='center'
					fontSize={{ sm: '10px', lg: '12px' }}
					color='gray.400'
				>
					STATUS
				</Text>
			),
			cell: (info) => (
				<Flex align='center'>
					{info.getValue().map((item: string, key: number) => {
						if (item === 'apple') {
							return (
								<Icons.AppleLogo
									key={key}
									color={iconColor}
									me='16px'
									h='18px'
									w='15px'
								/>
							)
						}
						if (item === 'android') {
							return (
								<Icons.AndroidLogo
									key={key}
									color={iconColor}
									me='16px'
									h='18px'
									w='16px'
								/>
							)
						}
						if (item === 'windows') {
							return (
								<Icons.WindowsLogo
									key={key}
									color={iconColor}
									h='18px'
									w='19px'
								/>
							)
						}

						return undefined
					})}
				</Flex>
			),
		}),
		columnHelper.accessor('date', {
			id: 'date',
			header: () => (
				<Text
					justifyContent='space-between'
					align='center'
					fontSize={{ sm: '10px', lg: '12px' }}
					color='gray.400'
				>
					DATE
				</Text>
			),
			cell: (info) => (
				<Text color={textColor} fontSize='sm' fontWeight='700'>
					{info.getValue()}
				</Text>
			),
		}),
		columnHelper.accessor('progress', {
			id: 'progress',
			header: () => (
				<Text
					justifyContent='space-between'
					align='center'
					fontSize={{ sm: '10px', lg: '12px' }}
					color='gray.400'
				>
					PROGRESS
				</Text>
			),
			cell: (info) => (
				<Flex align='center'>
					<Text me='10px' color={textColor} fontSize='sm' fontWeight='700'>
						{info.getValue()}%
					</Text>
					<Progress
						variant='table'
						colorScheme='brandScheme'
						h='8px'
						w='63px'
						value={info.getValue()}
					/>
				</Flex>
			),
		}),
	]
}

interface DevelopmentTableProps {
	tableData: Array<DevelopmentTableRow>
}

export default function DevelopmentTable({ tableData }: DevelopmentTableProps) {
	const [sorting, setSorting] = React.useState<SortingState>([])
	const defaultData = tableData
	const [data] = React.useState(() => [...defaultData])

	const textColor = useColorModeValue('secondaryGray.900', 'white')
	const iconColor = useColorModeValue('secondaryGray.500', 'white')
	const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100')
	const columns = getColumns(iconColor, textColor)

	const table = useReactTable({
		data,
		columns,
		state: {
			sorting,
		},
		onSortingChange: setSorting,
		getCoreRowModel: getCoreRowModel(),
		getSortedRowModel: getSortedRowModel(),
		debugTable: true,
	})

	return (
		<CustomCard
			flexDirection='column'
			w='100%'
			px='0px'
			overflowX={{ sm: 'scroll', lg: 'hidden' }}
		>
			<Flex px='25px' mb='8px' justifyContent='space-between' align='center'>
				<Text
					color={textColor}
					fontSize='22px'
					fontWeight='700'
					lineHeight='100%'
				>
					Development Table
				</Text>
			</Flex>
			<Box>
				<Table variant='simple' color='gray.500' mb='24px' mt='12px'>
					<Thead>
						{table.getHeaderGroups().map((headerGroup) => (
							<Tr key={headerGroup.id}>
								{headerGroup.headers.map((header) => {
									return (
										<Th
											key={header.id}
											colSpan={header.colSpan}
											pe='10px'
											borderColor={borderColor}
											cursor='pointer'
											onClick={header.column.getToggleSortingHandler()}
										>
											<Flex
												justifyContent='space-between'
												align='center'
												fontSize={{ sm: '10px', lg: '12px' }}
												color='gray.400'
											>
												{flexRender(
													header.column.columnDef.header,
													header.getContext()
												)}
												{{
													asc: '',
													desc: '',
												}[header.column.getIsSorted() as string] ?? null}
											</Flex>
										</Th>
									)
								})}
							</Tr>
						))}
					</Thead>
					<Tbody>
						{table
							.getRowModel()
							.rows.slice(0, 11)
							.map((row) => {
								return (
									<Tr key={row.id}>
										{row.getVisibleCells().map((cell) => {
											return (
												<Td
													key={cell.id}
													fontSize={{ sm: '14px' }}
													minW={{ sm: '150px', md: '200px', lg: 'auto' }}
													borderColor='transparent'
												>
													{flexRender(
														cell.column.columnDef.cell,
														cell.getContext()
													)}
												</Td>
											)
										})}
									</Tr>
								)
							})}
					</Tbody>
				</Table>
			</Box>
		</CustomCard>
	)
}
