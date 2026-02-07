import { cn } from '@/utils/classnames'
import React from 'react'
import { ErrorText } from '..'
import { PatternFormat } from 'react-number-format'

const Input = React.forwardRef(({ type, id, placeholder, className, error, pattern, ...props }, ref) => {
  const inputStyles = 'block w-full rounded-[4px] text-gray-900 shadow-sm ring-1 ring-inset py-4 px-4 ring-details-outline text-base leading-4 placeholder:text-subtitle focus:ring-inset focus:ring-primary-max disabled:opacity-30'
  return (
  <div className="w-full">
    {pattern
      ? (
        <PatternFormat
          className={cn(inputStyles, { 'ring-error-max': !!error })}
          placeholder={placeholder}
          format={pattern}
          {...props}
        />
        )
      : (
      <input
        ref={ref}
        type={type}
        id={id}
        maxLength={60}
        className={cn(
          inputStyles,
          className,
          { 'ring-error-max': !!error }
        )}
        placeholder={placeholder}
        {...props}
      />
        )}
      {error && <ErrorText>{error}</ErrorText >}
  </div>
  )
})
Input.displayName = 'Input'

export default Input
