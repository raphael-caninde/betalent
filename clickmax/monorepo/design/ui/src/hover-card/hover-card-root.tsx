import { type HoverCardProps, Root } from '@radix-ui/react-hover-card'
import type { JSX } from 'react'

export function HoverCardRoot({ children, ...props }: HoverCardProps): JSX.Element {
  return (
    <Root data-cm-component="hover-card-root" {...props}>
      {children}
    </Root>
  )
}
