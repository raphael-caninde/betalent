import type { JSX } from 'react'
import { cn } from '../cn'
import type { WindComponent } from '../types'

export function HeaderTitle({ children, className }: WindComponent): JSX.Element {
  return (
    <h1 data-cm-component="header-title" className={cn('cm-header-title', className)}>
      {children}
    </h1>
  )
}
