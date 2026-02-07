import { cn } from '../cn'
import type { WindComponent } from '../types'

export function ContextualBoxSubtitle({ children, className }: WindComponent): React.JSX.Element {
  return (
    <h3
      className={cn('font-semibold text-[9px] text-black-base uppercase leading-normal', className)}
    >
      {children}
    </h3>
  )
}
