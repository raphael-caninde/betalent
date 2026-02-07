import { Td, TableCellProps } from '@chakra-ui/react'

export default function StickyColumn({ children, ...props }: TableCellProps) {
	return (
		<Td position='sticky' minW='100px' zIndex='10' {...props}>
			{children}
		</Td>
	)
}
