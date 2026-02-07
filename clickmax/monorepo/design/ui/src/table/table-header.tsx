import type { JSX } from 'react'
import { cn } from '../cn'
import { PrimitiveTable } from '../primitive-table'
import type { WindComponent } from '../types'

export const TableHeader = ({ children, className }: WindComponent): JSX.Element => {
  return (
    <PrimitiveTable.Header className={cn('cm-table-header', className)}>
      {children}
    </PrimitiveTable.Header>
  )
}
