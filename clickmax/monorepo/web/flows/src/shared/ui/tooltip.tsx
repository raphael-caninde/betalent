import {
  Root,
  TooltipArrow,
  TooltipContent,
  type TooltipContentProps,
  TooltipPortal,
  TooltipProvider,
  type TooltipProviderProps,
  TooltipTrigger,
} from '@radix-ui/react-tooltip'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/classnames'

interface TooltipProps
  extends Pick<TooltipContentProps, 'side' | 'align' | 'alignOffset' | 'sideOffset' | 'children'>,
    Pick<TooltipProviderProps, 'delayDuration'> {
  title?: string
  message: ReactNode
  arrow?: boolean
  className?: string
  arrowClassName?: string
  disabled?: boolean
}

export function Tooltip({
  children,
  message,
  delayDuration,
  side,
  align,
  alignOffset,
  arrow,
  title,
  className,
  arrowClassName,
  disabled,
  sideOffset = 5,
}: TooltipProps) {
  return (
    <TooltipProvider delayDuration={delayDuration}>
      <Root>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipPortal>
          <TooltipContent
            side={side}
            align={align}
            alignOffset={alignOffset}
            className={cn(
              'will-change-[transform,opacity] data-[state=delayed-open]:data-[side=bottom]:animate-slideUpAndFade data-[state=delayed-open]:data-[side=left]:animate-slideRightAndFade data-[state=delayed-open]:data-[side=right]:animate-slideLeftAndFade data-[state=delayed-open]:data-[side=top]:animate-slideDownAndFade',
              'z-50 grid items-center gap-2 rounded-md border border-primary-300 bg-white px-3 py-4 text-center font-manrope text-black-base',
              className,
              disabled && 'hidden',
            )}
            sideOffset={sideOffset}
          >
            {title ? <span className="font-semibold text-lg leading-snug">{title}</span> : null}

            <span className="font-medium text-xs leading-[18px]">{message}</span>
            {arrow ? <TooltipArrow className={cn('fill-white', arrowClassName)} /> : null}
          </TooltipContent>
        </TooltipPortal>
      </Root>
    </TooltipProvider>
  )
}
