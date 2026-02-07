import type { ButtonHTMLAttributes } from 'react'
import { cn } from '@/shared/lib/classnames'

export function ActionButton({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        'rounded bg-primary-100/50 p-2 font-semibold text-[10px] text-primary-600 uppercase leading-[0.75] hover:bg-primary-100',
        className,
      )}
      {...props}
    />
  )
}
