import type { JSX } from 'react'
import { cn } from '../cn'
import type { WindComponent } from '../types'

export function HeaderSubtitle({ children, className }: WindComponent): JSX.Element {
  return (
    <h2 data-cm-component="header-subtitle" className={cn('cm-header-subtitle', className)}>
      {children}
    </h2>
  )
}
