import React from 'react'
import { cn } from '../lib/classnames.js'

export const TextArea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentPropsWithoutRef<'textarea'>
>(({ className, ...props }, ref) => {
  return (
    <textarea
      ref={ref}
      className={cn(
        className,
        'hide-scrollbar resize-none rounded-2xl border border-[#0000001f] bg-[#ffffffb8] px-4 py-3 text-sm outline-none hover:border-gray-500',
      )}
      {...props}
    />
  )
})

TextArea.displayName = 'TextArea'
