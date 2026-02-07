import { type DropdownMenuProps, Root } from '@radix-ui/react-dropdown-menu'
import type { JSX } from 'react'

export function DropdownRoot({ children, ...props }: DropdownMenuProps): JSX.Element {
  return (
    <Root data-cm-component="dropdown-root" {...props}>
      {children}
    </Root>
  )
}
