import { InputField } from '@clickmax/ui'
import { cva, type VariantProps } from 'class-variance-authority'
import React from 'react'
import { cn } from '@/shared/lib/classnames'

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

interface InputProps
  extends React.ComponentPropsWithoutRef<typeof InputField>,
    VariantProps<typeof inputVariants> {
  variant?: 'dashed' | 'default'
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ variant, className, ...props }, ref) => {
    return (
      <InputField
        ref={ref}
        className={cn(inputVariants({ variant }), className)} // Use inputVariants como função
        {...props}
      />
    )
  },
)

Input.displayName = 'Input'

export { Input }
