import type { TextareaHTMLAttributes } from 'react'
import React from 'react'
import { cn } from '@/shared/lib/classnames'
import ErrorText from '../error-text'

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: string
}

const TextArea = React.forwardRef<HTMLTextAreaElement, TextAreaProps>(
  ({ id, placeholder, className, error, ...props }, ref) => {
    return (
      <div className="w-full">
        <textarea
          ref={ref}
          id={id}
          className={cn(
            'block h-24 w-full resize-none rounded-[4px] px-4 py-4 text-base text-gray-900 leading-4 shadow-box-shadow outline-none placeholder:text-subtitle',
            'disabled:opacity-30',
            className,
            { 'ring-error-max': !!error },
          )}
          placeholder={placeholder}
          {...props}
        />

        {error && <ErrorText>{error}</ErrorText>}
      </div>
    )
  },
)

TextArea.displayName = 'TextArea'

export default TextArea
