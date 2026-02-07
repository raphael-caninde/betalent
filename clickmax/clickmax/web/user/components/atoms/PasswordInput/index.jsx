'use client'

import { cn } from '@/utils/classnames'
import React, { useState } from 'react'
import { ErrorText, Icons } from '..'

const ShowPasswordAdornment = (props) => {
  return (
    <button type='button' className='w-[56px] h-auto flex items-center justify-center bg-details-hover' {...props}>
      <Icons.ShowPasswordIcon className="stroke-[#7A8696]" />
    </button>
  )
}

const HidePasswordAdornment = (props) => {
  return (
    <button type='button' className='w-[56px] h-auto flex items-center justify-center bg-details-hover' {...props}>
      <Icons.HidePasswordIcon className="stroke-[#7A8696]" />
    </button>
  )
}

const PasswordInput = React.forwardRef(({ id, placeholder, className, error, ...props }, ref) => {
  const [showPassword, setShowPassword] = useState(false)
  const inputStyles = 'block w-full text-gray-900 text-base leading-4 p-4 placeholder:text-subtitle disabled:opacity-30'
  const containerStyles = 'flex overflow-hidden rounded-[4px] shadow-sm border border-details-outline bg-white focus-within:border-primary-max'

  const toggleShowPassword = () => setShowPassword(e => !e)

  const conditionalStyles = {
    input: 'pr-0 border-r border-details-outline',
    container: {
      'border-error-max': !!error
    }
  }

  return (
  <div className="w-full">
    <div className={cn(containerStyles, conditionalStyles.container, className)}>
      <input
        ref={ref}
        type={showPassword ? 'text' : 'password'}
        id={id}
        maxLength={32}
        className={cn(
          inputStyles,
          className,
          conditionalStyles.input,
        )}
        placeholder={placeholder}
        {...props}
      />
      {
        showPassword ? <HidePasswordAdornment onClick={toggleShowPassword} /> : <ShowPasswordAdornment onClick={toggleShowPassword} />
      }
    </div>
    {error && <ErrorText>{error}</ErrorText >}
  </div>
  )
})

PasswordInput.displayName = 'PasswordInput'

export default PasswordInput
