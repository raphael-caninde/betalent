'use client'

import { cn } from '@/utils/classnames'
import React, { useState } from 'react'
import { ErrorText } from '..'
import { formatPath } from '@/utils/formatters'

const URLInput = React.forwardRef(
  ({ type, id, placeholder, className, error, onChange, leftItem, clearUrl = true, disableFormatting = false, ...props }, ref) => {
    const [inputPath, setInputPath] = useState(props.defaultValue)

    const handleInputPathChange = (event) => {
      const value = event.target.value
      const inputPathFormatted = disableFormatting ? value : formatPath(value)

      setInputPath(inputPathFormatted)
    }

    const _leftItem = leftItem
      ? React.cloneElement(leftItem, {
        ...leftItem.props,
        className: cn(leftItem.props.className,
          {
            'border border-r-0 border-error-max text-error-max':
          !!error,
          })
      })
      : undefined

    return (
      <div className="w-full">
        <div className="flex w-full">
          {_leftItem || (
              <p
              className={cn(
                'flex items-center rounded-l py-3 px-3 justify-center border border-r-0 border-details-outline ring-details-outline bg-[#F5F7F9]',
                {
                  'border border-r-0 border-error-max text-error-max  bg-[#F5F7F9]':
                    !!error,
                }
              )}
            >
              /
            </p>
          )}

          <input
            value={inputPath}
            ref={ref}
            type={type}
            maxLength={60}
            id={id}
            className={cn(
              'block w-full rounded-[4px] rounded-l-none py-3 px-3 shadow-none text-gray-900 ring-1 ring-inset ring-details-outline text-base leading-4 placeholder:text-subtitle focus:ring-inset focus:ring-primary-max',
              'disabled:opacity-30',
              className,
              { 'ring-error-max': !!error }
            )}
            placeholder={placeholder}
            {...props}
            onChange={(e) => {
              if (clearUrl) {
                handleInputPathChange(e)
              }

              onChange(e)
            }}
          />
        </div>

        {error && <ErrorText>{error}</ErrorText >}
      </div>
    )
  }
)

URLInput.displayName = 'Input'

export default URLInput
