'use client'

import { cn } from '@/utils/classnames'
import { InputField, InputAdornment, InputAdornmentWrapper } from '@clickmax/ui'
import { forwardRef } from 'react'
import { tv } from 'tailwind-variants'

const fieldVariants = tv({
  variants: {
    size: {
      small: 'py-1 text-xs',
      medium: 'py-[10px] pr-[14px]',
    },
    withAdornment: {
      true: 'border-none bg-transparent text-inherit ring-0',
      false: '',
    },
    adornmentSide: {
      left: '',
      right: '',
    },
  },
  compoundVariants: [
    {
      size: 'small',
      withAdornment: false,
      class: 'w-[76px] px-2',
    },
    {
      size: 'small',
      withAdornment: true,
      adornmentSide: 'left',
      class: 'pl-[2px] pr-2',
    },
    {
      size: 'small',
      withAdornment: true,
      adornmentSide: 'right',
      class: 'pl-2 pr-[2px]',
    },
    {
      size: 'medium',
      withAdornment: false,
      class: 'w-[100px] px-[14px]',
    },
    {
      size: 'medium',
      withAdornment: true,
      adornmentSide: 'left',
      class: 'pl-1 pr-[14px]',
    },
    {
      size: 'medium',
      withAdornment: true,
      adornmentSide: 'right',
      class: 'pl-[14px] pr-1',
    },
  ],
  defaultVariants: {
    size: 'medium',
    withAdornment: false,
    adornmentSide: 'left',
  },
})

export const DrawerInput = forwardRef(
  ({ className, size, withAdornment, adornmentSide, ...props }, ref) => (
    <InputField
      ref={ref}
      className={cn(
        fieldVariants({ size, withAdornment, adornmentSide }),
        className
      )}
      {...props}
    />
  )
)

DrawerInput.displayName = 'DrawerInput'

const adornmentVariants = tv({
  base: 'border-none bg-transparent text-inherit',
  variants: {
    size: {
      small: '!py-1',
      medium: '!py-[10px] font-semibold',
    },
    side: {
      left: '!pr-0',
      right: '!pl-0',
    },
  },
  compoundVariants: [
    {
      size: 'small',
      side: 'left',
      class: '!pl-2',
    },
    {
      size: 'medium',
      side: 'left',
      class: '!pl-[14px]',
    },
  ],
  defaultVariants: {
    size: 'medium',
    side: 'left',
  },
})

export function DrawerInputAdornment ({
  size,
  className,
  side,
  ...props
}) {
  return (
    <InputAdornment
      className={cn(adornmentVariants({ size, side }), className)}
      side={side}
      {...props}
    />
  )
}

const wrapperVariants = tv({
  base: 'rounded-full text-black-base ring-1 ring-inset ring-gray-400 hover:ring-gray-500 focus:ring-gray-500',
  variants: {
    size: {
      small: 'w-[76px] text-xs',
      medium: 'w-[100px]',
    },
  },
  defaultVariants: {
    size: 'medium',
  },
})

export function DrawerInputAdornmentWrapper ({
  className,
  size,
  ...props
}) {
  return (
    <InputAdornmentWrapper
      className={cn(wrapperVariants({ size }), className)}
      {...props}
    />
  )
}
