import type { JSX } from 'react'
import { cn } from '../cn'
import { PrimitiveTable } from '../primitive-table'
import type { WindComponent } from '../types'

export const TableBody = ({ children, className }: WindComponent): JSX.Element => {
  return (
    <PrimitiveTable.Body className={cn('cm-table-body', className)}>{children}</PrimitiveTable.Body>
  )
}
