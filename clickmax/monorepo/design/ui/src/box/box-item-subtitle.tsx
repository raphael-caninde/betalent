import { cn } from '../cn'
import type { WindComponent } from '../types'

export function BoxItemSubtitle({ children, className }: WindComponent): React.JSX.Element {
  return (
    <p data-cm-component="box-item-subtitle" className={cn('cm-box-item-subtitle', className)}>
      {children}
    </p>
  )
}
