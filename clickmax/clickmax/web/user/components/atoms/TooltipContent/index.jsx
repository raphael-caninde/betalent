'use client'
import { cn } from '@/utils/classnames'
import * as Tooltip from '@radix-ui/react-tooltip'

export default function TooltipContent ({ children, side = 'top', align, className, content, showContent = true }) {
  return (
    <Tooltip.Provider>
      <Tooltip.Root>
        <Tooltip.Trigger asChild>
          {children}
        </Tooltip.Trigger>
        <Tooltip.Portal>
          {showContent && (
            <Tooltip.Content align={align} sideOffset={5} side={side} className={cn('bg-white border border-gray-300 rounded-md p-4 min-w-[126px] min-h-[116px]', className)} >
              {content}
            </Tooltip.Content>
          )}
        </Tooltip.Portal>
      </Tooltip.Root>
    </Tooltip.Provider>
  )
}
