import React from 'react'
import { manrope } from '@/styles/fonts'
import { cn } from '@/utils/classnames'

function Title ({ children, className, ...props }) {
  return <h1 className={cn('font-bold text-[28px] leading-[34px] text-heading', manrope.className, className)} {...props}>{children}</h1>
}

function Subtitle ({ children, className: externalClassName, size = 'xl', asChildren, ...props }) {
  const className = {
    default: cn('text-subtitle', manrope.className, externalClassName),
    xl: 'font-semibold text-xl leading-6',
    '2xl': 'font-medium text-2xl leading-6',
    base: 'text-base leading-[22px]',
    sm: 'font-medium text-sm leading-5',
  }

  const currentSize = className[size]

  if (asChildren) {
    return React.cloneElement(children, {
      className: cn(children.props.className, className.default, currentSize),
      ...props,
      ...children.props
    })
  }

  return <h2 className={cn(className.default, currentSize)} {...props}>{children}</h2>
}

function Body ({ children, className: externalClassName, size = 'base', ...props }) {
  const className = {
    base: 'text-base leading-6 font-medium',
    sm: 'text-sm leading-5',
    xs: 'text-xs leading-4',
    xxs: 'text-xxs leading-3',
    '2xl': 'text-2xl leading-8'
  }

  const currentSize = className[size]

  return <p className={cn('text-heading', manrope.className, externalClassName, currentSize)} {...props}>{children}</p>
}

export default { Title, Subtitle, Body }
