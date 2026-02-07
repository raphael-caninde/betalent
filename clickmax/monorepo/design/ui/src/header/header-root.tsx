import type { JSX, ReactNode } from 'react'
import { cn } from '../cn'
import { Skeleton } from '../skeleton'

export interface HeaderRootProps {
  children: ReactNode
  className?: string
  id?: string
  loading?: boolean
}
export function HeaderRoot({
  children,
  className,
  loading,
  ...props
}: HeaderRootProps): JSX.Element {
  return loading ? (
    <Skeleton />
  ) : (
    <header {...props} data-cm-component="header-root" className={cn('cm-header', className)}>
      {children}
    </header>
  )
}
