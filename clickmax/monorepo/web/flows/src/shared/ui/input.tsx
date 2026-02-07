import { InputField } from '@clickmax/ui'
import { cva } from 'class-variance-authority'
import React from 'react'
import { cn } from '../lib/classnames'

const inputVariants = cva('', {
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

interface InputProps extends React.ComponentPropsWithoutRef<typeof InputField> {
  variant?: 'dashed' | 'default'
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ variant, className, ...props }: InputProps, ref) => {
    return <InputField ref={ref} className={cn(inputVariants({ variant, className }))} {...props} />
  },
)
Input.displayName = 'Input'

export { Input }
