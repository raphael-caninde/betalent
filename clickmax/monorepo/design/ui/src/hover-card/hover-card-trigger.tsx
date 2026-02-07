import { type HoverCardTriggerProps, Trigger } from '@radix-ui/react-hover-card'
import type { JSX } from 'react'
import { cn } from '../cn'

export function HoverCardTrigger({
  children,
  className,
  ...props
}: HoverCardTriggerProps): JSX.Element {
  return (
    <Trigger
      data-cm-component="hover-card-trigger"
      className={cn('cm-hover-card-trigger', className)}
      {...props}
    >
      {children}
    </Trigger>
  )
}
