import React from 'react'
import type { VariantProps } from 'tailwind-variants'
import { tv } from 'tailwind-variants'
import { cn } from '@/shared/lib/classnames'
import { Loader } from '../icons'

const button = tv({
  base: 'w-full px-4 py-3 text-xs font-semibold text-white disabled:cursor-default disabled:opacity-50',
  variants: {
    variant: {
      solid: 'rounded-[32px]',
      outline: 'rounded-[32px] border border-gray-200 bg-transparent',
    },
    color: {
      primary: '',
      red: '',
      black: '',
    },
  },
  compoundVariants: [
    {
      color: 'primary',
      variant: 'solid',
      className: 'bg-primary-600 hover:bg-primary-700',
    },
    {
      color: 'primary',
      variant: 'outline',
      className: 'border-primary-600 text-primary-600',
    },
    {
      color: 'red',
      variant: 'outline',
      className: 'text-red-700',
    },
    {
      color: 'red',
      variant: 'solid',
      className: 'bg-red-600',
    },
    {
      color: 'black',
      variant: 'outline',
      className: 'border-gray-400 text-black-base hover:border-gray-500',
    },
  ],
  defaultVariants: { color: 'primary', variant: 'solid' },
})

export const Button = React.forwardRef<
  HTMLButtonElement,
  React.ComponentPropsWithoutRef<'button'> &
    VariantProps<typeof button> & {
      loader?: boolean
    }
>(({ children, color, variant, className, loader, ...props }, ref) => {
  return (
    <button ref={ref} {...props} className={button({ color, variant, className })}>
      {loader ? <Loader className={cn('mx-auto animate-spin')} /> : children}
    </button>
  )
})

Button.displayName = 'Button'
