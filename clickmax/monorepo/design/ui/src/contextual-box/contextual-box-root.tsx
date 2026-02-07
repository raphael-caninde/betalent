import { BoxRoot } from '../box'
import { cn } from '../cn'
import type { WindComponent } from '../types'

export function ContextualBoxRoot({ children, className }: WindComponent): React.JSX.Element {
  return (
    <BoxRoot
      data-cm-component="contextual-box"
      className={cn('flex justify-between p-8', className)}
    >
      {children}
    </BoxRoot>
  )
}
