import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { cn } from '../lib/classnames'

interface TooltipProps {
  children: React.ReactNode
  message: string
  side?: 'top' | 'right' | 'bottom' | 'left'
  open: boolean
}

export default function Tooltip({ children, message, side = 'top', open }: TooltipProps) {
  return (
    <TooltipPrimitive.Provider>
      <TooltipPrimitive.Root open={open}>
        <TooltipPrimitive.Trigger asChild>
          <div className="w-fit">{children}</div>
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
            'inline-flex items-center rounded-md px-4 py-2.5',
            'z-10 bg-black-base',
          )}
        >
          <TooltipPrimitive.Arrow className="fill-current text-black-base" />
          <span className="block text-white text-xs leading-none">{message}</span>
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}
