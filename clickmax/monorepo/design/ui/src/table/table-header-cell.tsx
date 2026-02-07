import type { JSX } from 'react'
import { cn } from '../cn'
import { PrimitiveTable } from '../primitive-table'
import type { TableHeaderCellProps } from '../types'

export const TableHeaderCell = ({ children, className }: TableHeaderCellProps): JSX.Element => {
  return (
    <PrimitiveTable.HeaderCell className={cn('cm-table-header-cell', className)}>
      {children}
    </PrimitiveTable.HeaderCell>
  )
}
