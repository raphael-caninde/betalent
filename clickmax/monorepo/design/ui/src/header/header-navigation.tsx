import type { JSX } from 'react'
import { cn } from '../cn'
import type { WindComponent } from '../types'

export function HeaderNavigation({ children, className }: WindComponent): JSX.Element {
  return (
    <div data-cm-component="header-navigation" className={cn('cm-header-navigation', className)}>
      {children}
    </div>
  )
}
