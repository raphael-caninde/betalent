import type { HTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { cn } from '@/shared/lib/classnames'

interface MessageContainerProps extends HTMLAttributes<HTMLDivElement> {
  hasContent?: boolean
  enabledButtons?: boolean
  isLoading?: boolean
}

export const MessageContainer = forwardRef<HTMLDivElement, MessageContainerProps>(
  ({ className, isLoading, hasContent, enabledButtons, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        'w-full cursor-pointer rounded-2xl border-[1.5px] border-gray-300 border-dashed hover:border-primary-400 data-[state=open]:border-primary-400',
        {
          'border-none': isLoading,
          'border-solid bg-gray-50': hasContent,
          'rounded-t-2xl rounded-b-none': hasContent && enabledButtons,
        },
        className,
      )}
      {...props}
    />
  ),
)

MessageContainer.displayName = 'MessageContainer'
