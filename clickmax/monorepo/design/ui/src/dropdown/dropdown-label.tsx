import { type DropdownMenuLabelProps, Label } from '@radix-ui/react-dropdown-menu'
import type { JSX } from 'react'

export function DropdownLabel({ children, ...props }: DropdownMenuLabelProps): JSX.Element {
  return (
    <Label data-cm-component="dropdown-label" asChild {...props}>
      {children}
    </Label>
  )
}
