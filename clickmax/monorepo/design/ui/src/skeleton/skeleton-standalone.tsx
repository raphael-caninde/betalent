import type { JSX } from 'react'
import { cn } from '../cn'

export interface SkeletonProps {
  className?: string
}

export function Skeleton({ className, ...props }: SkeletonProps): JSX.Element {
  // props allows you to override the data-cm-component attribute without exposing that this is possible
  return (
    <div data-cm-component="skeleton-root" {...props} className={cn('cm-skeleton', className)} />
  )
}
