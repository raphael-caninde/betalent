import type { JSX } from 'react'
import { cn } from '../cn'
import type { WindComponent } from '../types'

export function HeaderHeading({ children, className }: WindComponent): JSX.Element {
  return (
    <div data-cm-component="header-heading" className={cn('cm-header-heading', className)}>
      {children}
    </div>
  )
}
