import type { JSX, ReactNode } from 'react'
import { cn } from '../cn'

interface InputAdornmentProps {
  children: ReactNode
  className?: string
  side?: 'left' | 'right'
  error?: boolean
}

export function InputAdornment({
  children,
  className,
  side,
  error,
}: InputAdornmentProps): JSX.Element {
  return (
    <div
      data-side={side}
      data-error={error}
      className={cn('cm-input-adornment cm-input-off-shadows border-none ring-0', className)}
      data-cm-component="input-adornment"
    >
      {children}
    </div>
  )
}
