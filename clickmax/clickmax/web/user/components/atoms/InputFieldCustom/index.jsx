'use client'

import { cn } from '@/utils/classnames'
import { InputField } from '@clickmax/ui'
import React from 'react'

const inputVariants = cn('', {
  variants: {
    variant: {
      dashed:
        'border border-gray-400 border-dashed hover:border-gray-500 ring-0 focus:border focus:border-dashed focus:border-gray-500',
      default: '',
    },
  },
  defaultVariants: {
    variant: 'default',
  },
})

const InputFieldCustom = React.forwardRef(
  ({ variant, className, ...props }, ref) => {
    return (
      <InputField
        ref={ref}
        className={cn(inputVariants({ variant, className }))}
        {...props}
      />
    )
  }
)
InputFieldCustom.displayName = 'Input'

export default InputFieldCustom
