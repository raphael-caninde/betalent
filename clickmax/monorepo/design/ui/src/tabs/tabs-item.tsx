import { cloneElement, type JSX } from 'react'
import { cn } from '../cn'

export interface TabItemProps {
  children: JSX.Element
  className?: string
  active: boolean
}

export function TabItem({ children, active, className }: TabItemProps): JSX.Element {
  const Children = cloneElement(children, {
    'data-cm-component': 'tabs-item',
    'data-state': active.toString(),
    className: cn(
      'cm-tabs-item',
      className,

      children.props?.className,
    ),
  })

  return Children
}
