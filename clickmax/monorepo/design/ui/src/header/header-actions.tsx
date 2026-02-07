import type { JSX } from 'react'
import { cn } from '../cn'
import type { WindComponent } from '../types'

export function HeaderActions({ children, className }: WindComponent): JSX.Element {
  return (
    <div data-cm-component="header-actions" className={cn('cm-header-actions', className)}>
      {children}
    </div>
  )
}
