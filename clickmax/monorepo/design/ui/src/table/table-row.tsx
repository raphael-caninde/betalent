import { forwardRef } from 'react'
import { cn } from '../cn'
import { PrimitiveTable } from '../primitive-table'
import type { TableRowProps } from '../types'

export type { TableRowProps } from '../types'

export const TableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ children, className, ...props }, ref) => {
    return (
      <PrimitiveTable.Row ref={ref} className={cn('cm-table-row', className)} {...props}>
        {children}
      </PrimitiveTable.Row>
    )
  },
)
