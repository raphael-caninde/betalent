import { cn } from '@/utils/classnames'
import React from 'react'
import { ErrorText } from '..'

const TextArea = React.forwardRef(({ type, id, placeholder, className, error, ...props }, ref) => (
  <div className="w-full">
    <textarea
      ref={ref}
      type={type}
      id={id}
      className={cn(
        'block w-full rounded-[4px] h-24 resize-none text-gray-900 shadow-sm ring-1 ring-inset py-4 px-4 ring-details-outline text-base leading-4 placeholder:text-subtitle focus:ring-inset focus:ring-primary-max',
        'disabled:opacity-30',
        className,
        { 'ring-error-max': !!error }
      )}
      placeholder={placeholder}
      {...props}
    />

    {error && <ErrorText>{error}</ErrorText >}
  </div>
))
TextArea.displayName = 'Input'

export default TextArea
