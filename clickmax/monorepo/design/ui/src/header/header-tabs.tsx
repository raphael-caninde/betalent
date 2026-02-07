import type { JSX } from 'react'
import { cn } from '../cn'
import type { WindComponent } from '../types'

export function HeaderTabs({ children, className }: WindComponent): JSX.Element {
  return (
    <div data-cm-component="header-tabs" className={cn('cm-header-tabs', className)}>
      {children}
    </div>
  )
}
