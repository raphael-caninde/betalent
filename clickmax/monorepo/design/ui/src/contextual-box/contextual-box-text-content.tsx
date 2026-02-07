import { cn } from '../cn'
import type { WindComponent } from '../types'

export function ContextualBoxTextContent({
  children,
  className,
}: WindComponent): React.JSX.Element {
  return (
    <div className={cn('flex h-full w-full max-w-[213px] flex-col justify-between', className)}>
      {children}
    </div>
  )
}
