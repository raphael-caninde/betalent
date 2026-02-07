import type { ComponentProps } from 'react'
import React from 'react'
import { cn } from '@/shared/lib/classnames'

interface SubtitleProps extends ComponentProps<'h2'> {
  children: React.ReactNode
  className?: string
  size?: 'base' | 'sm' | 'xl' | 'default' | '2xl'
  asChildren?: boolean
}

export default function Subtitle({
  children,
  className: externalClassName,
  size = 'xl',
  asChildren,
  ...props
}: SubtitleProps) {
  const className = {
    default: cn('text-subtitle font-manrope', externalClassName),
    xl: 'font-semibold text-xl leading-6',
    '2xl': 'font-medium text-2xl leading-6',
    base: 'text-base leading-[22px]',
    sm: 'font-medium text-sm leading-5',
  }

  const currentSize = className[size]

  if (asChildren) {
    if (React.isValidElement(children)) {
      return React.cloneElement(children, {
        className: cn(children.props.className, className.default, currentSize),
        ...props,
        ...children.props,
      })
    }
  }

  return (
    <h2 className={cn(className.default, currentSize)} {...props}>
      {children}
    </h2>
  )
}
