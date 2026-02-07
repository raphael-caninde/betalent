import type { JSX } from 'react'
import { cn } from '../cn'
import { Skeleton } from '../skeleton'

export interface ListBoxListProps {
  items: JSX.Element[]
  emptyText: string
  loading?: boolean
  className?: string
}

export function ListBoxList({
  className,
  items,
  loading,
  emptyText,
}: ListBoxListProps): JSX.Element {
  const isEmpty = !loading && items.length === 0

  if (loading) {
    return <Skeleton />
  }

  return isEmpty ? (
    <p className="flex h-full flex-col items-center justify-center font-manrope font-medium text-gray-500 text-sm">
      {emptyText}
    </p>
  ) : (
    <ul data-cm-component="list-box-list" className={cn('mt-10 flex flex-col gap-6', className)}>
      {items}
    </ul>
  )
}
