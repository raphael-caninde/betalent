import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import { cn } from '@/shared/lib/classnames'

interface TooltipProps {
  children: React.ReactNode
  message: string
  delayDuration?: number
  side?: React.ComponentProps<typeof TooltipPrimitive.Content>['side']
}

export function Tooltip({ children, message, delayDuration, side }: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            className={cn(
              'will-change-[transform,opacity] data-[state=delayed-open]:data-[side=bottom]:animate-slideUpAndFade data-[state=delayed-open]:data-[side=left]:animate-slideRightAndFade data-[state=delayed-open]:data-[side=right]:animate-slideLeftAndFade data-[state=delayed-open]:data-[side=top]:animate-slideDownAndFade',
              'z-50 inline-flex items-center rounded-md bg-black-charcoal px-4 py-2.5',
            )}
            sideOffset={5}
          >
            <span className="block font-bold text-white text-xs leading-none">{message}</span>
            <TooltipPrimitive.Arrow className="fill-black-charcoal" />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}
