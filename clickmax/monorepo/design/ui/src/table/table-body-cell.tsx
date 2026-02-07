import type { JSX } from 'react'
import { cn } from '../cn'
import { PrimitiveTable } from '../primitive-table'
import type { TableDataCellProps } from '../types'

export const TableBodyCell = ({ children, className }: TableDataCellProps): JSX.Element => {
  return (
    <PrimitiveTable.DataCell className={cn('cm-table-body-cell', className)}>
      {children}
    </PrimitiveTable.DataCell>
  )
}
