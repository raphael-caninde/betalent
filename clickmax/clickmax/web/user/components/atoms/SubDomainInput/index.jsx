import { cn } from '@/utils/classnames'
import React from 'react'
import { ErrorText } from '..'

const SubDomainInput = React.forwardRef(({ type, id, placeholder, className, error, ...props }, ref) => (
  <div className="w-full">
  <div className="flex w-full">
    <input
      ref={ref}
      type={type}
      id={id}
      className={cn(
        'max-h-[54px] block w-full rounded shadow-none text-gray-900 ring-1 ring-inset ring-details-outline py-4 px-4 text-base leading-4 placeholder:text-subtitle focus:ring-inset focus:ring-primary-max',
        'disabled:opacity-30',
        className,
        { 'ring-error-max': !!error }
      )}
      placeholder={placeholder}
      {...props}
    />
    <p className={cn('max-h-[54px] flex items-center rounded-r py-4 px-4 justify-center border border-l-0 border-details-outline ring-details-outline bg-[#F5F7F9]',
      { 'border border-l-0 border-error-max text-error-max  bg-[#F5F7F9]': !!error }
    )}>.</p>
  </div>
    {error && <ErrorText>{error}</ErrorText >}
  </div>
))
SubDomainInput.displayName = 'Input'

export default SubDomainInput
