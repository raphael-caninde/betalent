import { type DropdownMenuTriggerProps, Trigger } from '@radix-ui/react-dropdown-menu'
import type { JSX, ReactNode } from 'react'
import { cn } from '../cn'

export interface DropdownTriggerProps extends DropdownMenuTriggerProps {
  children: ReactNode
}

export function DropdownTrigger({
  children,
  className,
  ...props
}: DropdownTriggerProps): JSX.Element {
  return (
    <Trigger
      asChild
      data-cm-component="dropdown-trigger"
      className={cn('cm-dropdown-trigger', className)}
      {...props}
    >
      {children}
    </Trigger>
  )
}
