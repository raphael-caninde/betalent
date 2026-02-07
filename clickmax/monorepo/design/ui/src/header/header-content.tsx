import type { JSX } from 'react'
import { cn } from '../cn'
import type { WindComponent } from '../types'

export function HeaderContent({ children, className }: WindComponent): JSX.Element {
  return (
    <div data-cm-component="header-content" className={cn('cm-header-content', className)}>
      {children}
    </div>
  )
}
