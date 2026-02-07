import { type DropdownMenuPortalProps, Portal } from '@radix-ui/react-dropdown-menu'
import type { JSX } from 'react'

export function DropdownPortal({ children, ...props }: DropdownMenuPortalProps): JSX.Element {
  return (
    <Portal data-cm-component="dropdown-portal" {...props}>
      {children}
    </Portal>
  )
}
