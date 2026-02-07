import { Arrow, type DropdownMenuArrowProps } from '@radix-ui/react-dropdown-menu'
import type { JSX } from 'react'
import { cn } from '../cn'

export function DropdownArrow({
  className,
  children,
  ...props
}: DropdownMenuArrowProps): JSX.Element {
  return (
    <Arrow
      data-cm-component="dropdown-arrow"
      className={cn('cm-dropdown-arrow', className)}
      {...props}
    >
      {children}
    </Arrow>
  )
}
