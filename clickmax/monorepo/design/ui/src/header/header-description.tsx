import type { JSX } from 'react'
import { cn } from '../cn'
import type { WindComponent } from '../types'

export function HeaderDescription({ children, className }: WindComponent): JSX.Element {
  return (
    <p data-cm-component="header-description" className={cn('cm-header-description', className)}>
      {children}
    </p>
  )
}
