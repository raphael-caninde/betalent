import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/classnames'

interface TooltipProps extends TooltipPrimitive.TooltipProps {
  children: ReactNode
  message: string
  side?: 'top' | 'right' | 'bottom' | 'left'
  className?: string
}

export default function Tooltip({
  children,
  message,
  side = 'top',
  className,
  ...props
}: TooltipProps) {
  return (
    <TooltipPrimitive.Provider>
      <TooltipPrimitive.Root {...props}>
        <TooltipPrimitive.Trigger asChild>
          <div className={cn('w-fit', className)}>{children}</div>
        </TooltipPrimitive.Trigger>
        <TooltipPrimitive.Content
          side={side}
          hideWhenDetached
          sideOffset={4}
          className={cn(
            'radix-side-top:animate-slide-down-fade',
            'radix-side-right:animate-slide-left-fade',
            'radix-side-bottom:animate-slide-up-fade',
            'radix-side-left:animate-slide-right-fade',
            'inline-flex items-center rounded-2xl px-4 py-1.5',
            'z-10 bg-gradient-to-b from-[#1F2123] to-[#000000]',
          )}
        >
          <TooltipPrimitive.Arrow className="fill-current text-[#1F2123]" />
          <span className="block text-[#EDEEEF] text-xs leading-[150%]">{message}</span>
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}
