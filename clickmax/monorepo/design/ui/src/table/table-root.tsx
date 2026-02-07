import type { JSX } from 'react'
import { cn } from '../cn'
import { PrimitiveTable } from '../primitive-table'
import { Skeleton } from '../skeleton'

export interface TableRootProps {
  loading?: boolean
  children?: React.ReactNode
  className?: string
  boxClassName?: string
}

export const TableRoot = ({
  loading,
  children,
  className,
  boxClassName,
}: TableRootProps): JSX.Element => {
  return loading ? (
    <Skeleton className="table-auto" />
  ) : (
    <div className={cn('cm-table-container', boxClassName)}>
      <PrimitiveTable.Root className={cn('cm-table-root', className)}>
        {children}
      </PrimitiveTable.Root>
    </div>
  )
}
