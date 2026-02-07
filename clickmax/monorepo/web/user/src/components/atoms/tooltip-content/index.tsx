import * as Tooltip from '@radix-ui/react-tooltip'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/classnames'

interface TooltipContentProps {
  children: ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  align?: 'start' | 'center' | 'end'
  className?: string
  content: ReactNode
  showContent?: boolean
}

export default function TooltipContent({
  children,
  side = 'top',
  align,
  className,
  content,
  showContent = true,
}: TooltipContentProps) {
  return (
    <Tooltip.Provider>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
        <Tooltip.Portal>
          {showContent && (
            <Tooltip.Content
              align={align}
              sideOffset={5}
              side={side}
              className={cn(
                'min-h-[116px] min-w-[126px] rounded-md border border-gray-300 bg-white p-4',
                className,
              )}
            >
              {content}
            </Tooltip.Content>
          )}
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
