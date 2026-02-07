import { cn } from '../cn'
import type { WindComponent } from '../types'

export function ContextualBoxTitle({ children, className }: WindComponent): React.JSX.Element {
  return <h2 className={cn('font-semibold text-2xl text-black-base', className)}>{children}</h2>
}
