import type { JSX } from 'react'
import type { TableHeaderCellProps } from '../types'

export function PrimitiveTableHeaderCell({
  children,
  className,
  lastIndex: _lastIndex,
  index: _index,
  ...props
}: TableHeaderCellProps): JSX.Element {
  return (
    <th data-cm-component="table-header-cell" className={className} {...props}>
      {children}
    </th>
  )
}
