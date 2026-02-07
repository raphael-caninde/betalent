import { type DropdownMenuItemProps, Item } from '@radix-ui/react-dropdown-menu'
import type { JSX } from 'react'
import { cn } from '../cn'

export function DropdownItem({
  className,
  children,
  ...props
}: DropdownMenuItemProps): JSX.Element {
  return (
    <Item
      data-cm-component="dropdown-item"
      className={cn('cm-dropdown-item', className)}
      {...props}
    >
      {children}
    </Item>
  )
}
