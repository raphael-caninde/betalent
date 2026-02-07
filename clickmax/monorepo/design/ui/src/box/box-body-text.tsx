import { cn } from '../cn'
import type { WindComponent } from '../types'

export function BoxBodyText({ children, className }: WindComponent): React.JSX.Element {
  return (
    <p data-cm-component="box-body-text" className={cn('cm-box-body-text', className)}>
      {children}
    </p>
  )
}
