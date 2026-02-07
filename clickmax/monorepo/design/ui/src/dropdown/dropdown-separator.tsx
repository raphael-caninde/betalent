import { type DropdownMenuSeparatorProps, Separator } from '@radix-ui/react-dropdown-menu'
import type { JSX } from 'react'
import { cn } from '../cn'

export function DropdownSeparator({
  className,
  ...props
}: DropdownMenuSeparatorProps): JSX.Element {
  return (
    <Separator
      className={cn('cm-dropdown-separator', className)}
      data-cm-component="dropdown-separator"
      {...props}
    />
  )
}
