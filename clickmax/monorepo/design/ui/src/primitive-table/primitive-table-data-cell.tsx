import type { JSX } from 'react'
import type { TableDataCellProps } from '../types'

export function PrimitiveTableDataCell({
  children,
  className,
  lastIndex: _lastIndex,
  index: _index,
  ...props
}: TableDataCellProps): JSX.Element {
  return (
    <td data-cm-component="table-data-cell" className={className} {...props}>
      {children}
    </td>
  )
}
