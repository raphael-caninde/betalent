import { forwardRef } from 'react'
import type { TableRowProps } from '../types'

export const PrimitiveTableRow = forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ children, className, lastIndex: _lastIndex, index: _index, ...props }, ref) => {
    return (
      <tr ref={ref} data-cm-component="table-row" className={className} {...props}>
        {children}
      </tr>
    )
  },
)
