import type { ButtonHTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { cn } from '@/shared/lib/classnames'

export const MessageButtonAdd = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, ...props }, ref) => (
  <button
    {...props}
    ref={ref}
    className={cn(
      'w-full rounded-b-2xl border border-gray-300 border-t-transparent border-dashed p-4 text-left font-semibold text-[13px] text-primary-800 leading-[120%] hover:enabled:border-[1.5px] hover:enabled:border-primary-400 disabled:opacity-50',
      className,
    )}
  />
))

MessageButtonAdd.displayName = 'MessageButtonAdd'
