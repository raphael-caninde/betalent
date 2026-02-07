import { cn } from '../cn'
import type { WindComponent } from '../types'

export function BoxItemTitle({ children, className }: WindComponent): React.JSX.Element {
  return (
    <p data-cm-component="box-item-title" className={cn('cm-box-item-title', className)}>
      {children}
    </p>
  )
}
