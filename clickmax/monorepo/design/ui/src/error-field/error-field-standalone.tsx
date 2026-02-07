import type { JSX } from 'react'
import { cn } from '../cn'

export interface ErrorTextProps {
  className?: string
  children: string
  id?: string
}

export function ErrorField({ className, children, id }: ErrorTextProps): JSX.Element {
  return (
    <p
      className={cn('cm-error-field', className)}
      data-cm-component="error-field"
      id={id}
      role="alert"
    >
      {children}
    </p>
  )
}
