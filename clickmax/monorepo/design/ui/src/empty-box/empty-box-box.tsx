import type { JSX, ReactNode } from 'react'
import { cn } from '../cn'

export interface EmptyBoxBoxProps {
  title: ReactNode
  subtitle: ReactNode
  button: ReactNode
  className?: string
}

export function EmptyBoxBox({ title, subtitle, button, className }: EmptyBoxBoxProps): JSX.Element {
  return (
    <div className={cn('cm-empty-box', className)} data-cm-component="empty-box">
      <h2 className="cm-empty-box-title">{title}</h2>
      <h4 className="cm-empty-box-subtitle">{subtitle}</h4>
      {button && button}
    </div>
  )
}
