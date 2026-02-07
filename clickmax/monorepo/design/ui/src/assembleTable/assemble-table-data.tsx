import type { JSX } from 'react'
import { DataCell, Row } from '../primitive-table/primitive-table'
import type { TableData } from '../types'

interface AssembleTableDataProps {
  data: TableData[]
  DataCell?: typeof DataCell
  Row?: typeof Row
}
export function assembleTableData({
  data,
  DataCell: _DataCell,
  Row: _Row,
}: AssembleTableDataProps): JSX.Element[] {
  const RowComponent = _Row || Row
  const DataCellComponent = _DataCell || DataCell

  return data.map(({ cells, rowProps }, rowIndex) => (
    <RowComponent
      key={rowIndex}
      index={rowIndex}
      lastIndex={rowIndex === data.length - 1}
      {...rowProps}
    >
      {cells.map(({ content, props }, cellIndex) => (
        <DataCellComponent
          // this is ordered, so we can use the index as a key
          key={cellIndex}
          {...props}
          index={cellIndex}
          lastIndex={cellIndex === cells.length - 1}
        >
          {content}
        </DataCellComponent>
      ))}
    </RowComponent>
  ))
}
