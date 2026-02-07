import type { JSX, ReactNode } from 'react'
import { cn } from '../cn'
import { Skeleton } from '../skeleton'

export interface ListBoxRootProps {
  children: ReactNode
  className?: string
  loading?: boolean
}

export function ListBoxRoot({
  children,
  className,
  loading,
  ...props
}: ListBoxRootProps): JSX.Element {
  return loading ? (
    <Skeleton className={className} />
  ) : (
    <div data-cm-component="list-box" {...props} className={cn('cm-list-box', className)}>
      {children}
    </div>
  )
}
