import type { JSX } from 'react'
import { assembleTableColumns, assembleTableData } from '../assembleTable'
import { cn } from '../cn'
import { DataCell, HeaderCell, PrimitiveTable, Row } from '../primitive-table'
import { Skeleton } from '../skeleton'
import type { TableColumn, TableData } from '../types'

type Columns = TableColumn[]
type Data = TableData[]

interface RootProps {
  columns: Columns
  data: Data
  loading?: boolean
  emptyText: string
}
export function TableBoxRoot({ columns, data, loading, emptyText }: RootProps): JSX.Element {
  const assembledTableData = assembleTableData({
    data,
    DataCell,
    Row,
  })

  const isEmpty = !loading && assembledTableData.length === 0

  return loading ? (
    <Skeleton className="table-auto" />
  ) : (
    <PrimitiveTable.Root
      className={cn(
        'h-full w-full table-auto',
        { 'mt-[75px]': !isEmpty },
        isEmpty && 'flex h-full items-center justify-center',
      )}
    >
      {!isEmpty && (
        <PrimitiveTable.Header>
          <PrimitiveTable.Row>
            {assembleTableColumns({
              columns,
              HeaderCell,
            })}
          </PrimitiveTable.Row>
        </PrimitiveTable.Header>
      )}

      <PrimitiveTable.Body>
        {isEmpty ? (
          <p className="flex h-full flex-col items-center justify-center font-manrope font-medium text-gray-500 text-sm">
            {emptyText}
          </p>
        ) : (
          assembledTableData
        )}
      </PrimitiveTable.Body>
    </PrimitiveTable.Root>
  )
}
