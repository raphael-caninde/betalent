import type { JSX } from 'react'
import { Box } from '../box'
import { cn } from '../cn'
import { Skeleton } from '../skeleton'
import type { TableColumn, TableData } from '../types'
import { TableBoxRoot } from './table-box-root'

type Columns = TableColumn[]
type Data = TableData[]

export interface TableBoxAssembledProps {
  title: string
  columns: Columns
  data: Data
  loading?: boolean
  emptyText: string
}
export function TableBoxAssembled({
  title,
  loading,
  ...props
}: TableBoxAssembledProps): JSX.Element {
  const isEmpty = !loading && props.data.length === 0

  return loading ? (
    <Skeleton className="table-auto" />
  ) : (
    <Box.Root className="px-4">
      <Box.Title className="px-2">{title}</Box.Title>
      <div className={cn('w-full', { 'h-full': isEmpty })}>
        <TableBoxRoot {...props} />
      </div>
    </Box.Root>
  )
}
