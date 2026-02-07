import { type ComponentProps, forwardRef } from 'react'
import { cn } from '../cn'
import { PrimitiveTable } from '../primitive-table'

export const TableBoxBodyRow = forwardRef<HTMLTableRowElement>(
  (props: ComponentProps<(typeof PrimitiveTable)['Row']>, ref) => {
    return (
      <PrimitiveTable.Row
        {...props}
        ref={ref}
        className={cn('rounded-lg transition-colors hover:bg-gray-200', props.className)}
        data-cm-component="table-body-row"
      />
    )
  },
)
