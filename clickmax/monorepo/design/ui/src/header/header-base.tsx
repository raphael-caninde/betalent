import type { JSX, ReactNode } from 'react'
import { cn } from '../cn'

export interface HeaderBaseProps {
  children: ReactNode
  className?: string
  id?: string
  loading?: boolean
}

export function HeaderBase({ children, className, ...props }: HeaderBaseProps): JSX.Element {
  return (
    <div {...props} data-cm-component="header-base" className={cn('cm-header-base', className)}>
      {children}
    </div>
  )
}
