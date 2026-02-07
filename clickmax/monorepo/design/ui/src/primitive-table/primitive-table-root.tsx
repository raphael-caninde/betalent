import type { JSX } from 'react'
import type { WindComponent } from '../types'

export function PrimitiveTableRoot({ children, className }: WindComponent): JSX.Element {
  return (
    <table className={className} data-cm-component="table-root">
      {children}
    </table>
  )
}
