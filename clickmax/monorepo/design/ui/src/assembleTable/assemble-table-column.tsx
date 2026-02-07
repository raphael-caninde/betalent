import type { JSX } from 'react'
import { HeaderCell } from '../primitive-table/primitive-table'
import type { TableColumn, TableHeaderCellProps } from '../types'

interface AssembleTableColumnsProps {
  columns: TableColumn[]
  HeaderCell?: (props: TableHeaderCellProps) => JSX.Element
}
export function assembleTableColumns({
  columns,
  HeaderCell: _HeaderCell,
}: AssembleTableColumnsProps): JSX.Element[] {
  const HeaderCellComponent = _HeaderCell || HeaderCell

  return columns.map(({ props, content }, index) => (
    <HeaderCellComponent
      // this is ordered, so we can use the index as a key
      key={index}
      {...props}
      index={index}
      lastIndex={index === columns.length - 1}
    >
      {content}
    </HeaderCellComponent>
  ))
}
