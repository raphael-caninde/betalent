import React from 'react'
import { cn } from '@/shared/lib/classnames'

export const TextArea = React.forwardRef<HTMLTextAreaElement, React.ComponentProps<'textarea'>>(
  (props, ref) => {
    return (
      <div className="flex h-full w-full flex-col">
        <textarea
          ref={ref}
          {...props}
          className={cn(
            'custom-scrollbar h-full w-full resize-none rounded-2xl border border-gray-200 bg-white p-4 font-semibold text-gray-600 text-sm outline-none',
            props.className,
          )}
        />

        {props.maxLength ? (
          <p className="mt-2 self-end font-semibold text-gray-500 text-xs">
            {props.value?.toLocaleString().length || 0}/{props.maxLength}
          </p>
        ) : null}
      </div>
    )
  },
)

TextArea.displayName = 'TextArea'
