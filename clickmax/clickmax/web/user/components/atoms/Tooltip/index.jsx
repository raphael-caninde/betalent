'use client'

import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import React from 'react'
import { cn } from '@/utils/classnames'

export default function Tooltip ({ children, message, side = 'top', className, ...props }) {
  return (
    <TooltipPrimitive.Provider>
      <TooltipPrimitive.Root {...props}>
        <TooltipPrimitive.Trigger asChild>
          <div className={cn('w-fit', className)}>
            {children}
          </div>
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
            'bg-heading z-10'
          )}
        >
          <TooltipPrimitive.Arrow className="fill-current text-heading" />
          <span className="block text-xs leading-none text-white">
            {message}
          </span>
        </TooltipPrimitive.Content>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  )
}
