import { Content, type HoverCardContentProps } from '@radix-ui/react-hover-card'
import type { JSX } from 'react'
import { cn } from '../cn'

export function HoverCardContent({
  children,
  className,
  ...props
}: HoverCardContentProps): JSX.Element {
  return (
    <Content
      className={cn('cm-hover-card-content', className)}
      data-cm-component="hover-card-content"
      {...props}
    >
      {children}
    </Content>
  )
}
