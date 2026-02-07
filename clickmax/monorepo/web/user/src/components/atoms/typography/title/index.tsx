import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib/classnames'

interface TitleProps extends ComponentProps<'h1'> {
  children: React.ReactNode
  className?: string
}

export default function Title({ children, className, ...props }: TitleProps) {
  return (
    <h1
      className={cn('font-bold font-manrope text-[28px] text-heading leading-[34px]', className)}
      {...props}
    >
      {children}
    </h1>
  )
}
