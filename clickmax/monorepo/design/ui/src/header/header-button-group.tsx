import type { JSX } from 'react'
import { cn } from '../cn'
import type { WindComponent } from '../types'

export function HeaderButtonGroup({ children, className }: WindComponent): JSX.Element {
  return (
    <div
      data-cm-component="header-button-group"
      className={cn('cm-header-button-group', className)}
    >
      {children}
    </div>
  )
}
