import { Content, type DropdownMenuContentProps } from '@radix-ui/react-dropdown-menu'
import type { JSX } from 'react'
import { cn } from '../cn'

export function DropdownContent({
  children,
  className,
  ...props
}: DropdownMenuContentProps): JSX.Element {
  return (
    <Content
      className={cn('cm-dropdown-content', className)}
      data-cm-component="dropdown-content"
      {...props}
    >
      {children}
    </Content>
  )
}
