import { type ButtonHTMLAttributes, forwardRef } from 'react'
import { cn } from '@/shared/lib/classnames'
import { ArrowRight } from '@/shared/ui/icons'

export const EmptyNextStepButton = forwardRef<
  HTMLButtonElement,
  ButtonHTMLAttributes<HTMLButtonElement>
>(({ className, children, ...props }, ref) => (
  <button
    ref={ref}
    className={cn(
      'flex w-full items-center justify-between rounded-2xl border border-gray-400 border-dashed px-6 py-7 transition-all ease-out hover:enabled:border-primary-500 hover:enabled:border-solid disabled:opacity-50',
      className,
    )}
    {...props}
  >
    <span className="font-manrope font-medium text-black-base text-sm leading-[16.8px]">
      {children}
    </span>
    <ArrowRight />
  </button>
))

EmptyNextStepButton.displayName = 'EmptyNextStepButton'
