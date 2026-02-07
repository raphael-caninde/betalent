import type { HTMLAttributes, JSX, ReactNode } from 'react'
import { cn } from '../cn'

export interface SidebarProps extends HTMLAttributes<HTMLDivElement> {
  children?: ReactNode
  zIndex?: number
  className?: string
  open: boolean
  lockBackgroundScroll?: boolean
  onMouseEnter?: () => void
  onMouseLeave?: () => void
}

export function Sidebar({
  open,
  children,
  zIndex,
  className,
  onMouseEnter,
  onMouseLeave,
  ...props
}: SidebarProps): JSX.Element {
  return (
    <div
      data-cm-component="sidebar"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      className="relative"
      {...props}
    >
      <aside className={cn('cm-sidebar', className)} style={{ zIndex }} data-open={open.toString()}>
        {children}
      </aside>
    </div>
  )
}
