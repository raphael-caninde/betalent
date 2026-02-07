import type { JSX } from 'react'
import type { WindComponent } from '../types'

export function PrimitiveTableBody({ children, className }: WindComponent): JSX.Element {
  return <tbody className={className}>{children}</tbody>
}
