import type { ComponentProps, JSX } from 'react'
import { cn } from '../cn'

export interface LabelProps extends ComponentProps<'label'> {
  required?: boolean
}

export function Label({ htmlFor, className, children, required }: LabelProps): JSX.Element {
  return (
    <label className={cn('cm-label', className)} htmlFor={htmlFor} data-cm-component="label">
      {children}
      {required && <span className="px-1 text-primary-800">*</span>}
    </label>
  )
}
