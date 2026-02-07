import { cn } from '../cn'
import { Skeleton } from '../skeleton'

export interface BoxRootProps {
  children: React.ReactNode
  className?: string
  loading?: boolean
}

export function BoxRoot({
  children,
  className,
  loading,
  ...props
}: BoxRootProps): React.JSX.Element {
  // props allows you to override the data-cm-component attribute without exposing that this is possible
  return loading ? (
    <Skeleton className={className} />
  ) : (
    <div data-cm-component="box-root" {...props} className={cn('cm-box', className)}>
      {children}
    </div>
  )
}
