import type { JSX, ReactNode } from 'react'
import { cn } from '../cn'

export interface TabsGroupProps {
  children: ReactNode
  className?: string
}

export function TabsGroup({ children, className }: TabsGroupProps): JSX.Element {
  return (
    <div data-cm-component="tabs-group" className={cn('cm-tabs-group', className)}>
      {children}
    </div>
  )
}
