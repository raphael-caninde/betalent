import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/classnames'

interface BodyProps extends ComponentProps<'p'> {
  children: React.ReactNode
  className?: string
  size?: 'base' | 'sm' | 'xs' | 'xxs' | '2xl'
}

export default function Body({
  children,
  className: externalClassName,
  size = 'base',
  ...props
}: BodyProps) {
  const className = {
    base: 'text-base leading-6 font-medium',
    sm: 'text-sm leading-5',
    xs: 'text-xs leading-4',
    xxs: 'text-xxs leading-3',
    '2xl': 'text-2xl leading-8',
  }

  const currentSize = className[size]

  return (
    <p className={cn('font-manrope text-heading', externalClassName, currentSize)} {...props}>
      {children}
    </p>
  )
}
