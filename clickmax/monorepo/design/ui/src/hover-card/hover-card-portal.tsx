import { type HoverCardPortalProps, Portal } from '@radix-ui/react-hover-card'
import type { JSX } from 'react'

export function HoverCardPortal({ children, ...props }: HoverCardPortalProps): JSX.Element {
  return (
    <Portal data-cm-component="hover-card-portal" {...props}>
      {children}
    </Portal>
  )
}
