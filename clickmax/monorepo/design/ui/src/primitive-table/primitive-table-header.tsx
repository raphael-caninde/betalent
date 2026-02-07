import type { JSX } from 'react'
import type { WindComponent } from '../types'

export function PrimitiveTableHeader({ children, className }: WindComponent): JSX.Element {
  return <thead className={className}>{children}</thead>
}
