import type { VariantProps } from 'tailwind-variants'
import { tv } from 'tailwind-variants'
import { cn } from '@/shared/lib/classnames'

const root = tv({
  base: 'flex justify-between gap-8 rounded-2xl bg-white p-6',
  variants: {
    column: {
      true: 'flex-col justify-start gap-6',
    },
  },
})

function Root({ children, className, column }: WindComponent & VariantProps<typeof root>) {
  return <div className={root({ className, column })}>{children}</div>
}

function Heading({ children, className }: WindComponent) {
  return <div className={cn('flex w-full max-w-[230px] flex-col gap-6', className)}>{children}</div>
}

function Title({ children, className }: WindComponent) {
  return <p className={cn('font-extrabold text-black-base text-sm', className)}>{children}</p>
}

function Description({ children, className }: WindComponent) {
  return (
    <p
      data-description
      className={cn('font-semibold text-gray-800 text-sm tracking-tight', className)}
    >
      {children}
    </p>
  )
}

function InputGroup({ children, className }: WindComponent) {
  return (
    <div
      className={cn(
        'flex items-center gap-4 [&_[data-description]]:min-w-[230px] [&_[data-description]]:max-w-[230px]',
        className,
      )}
    >
      {children}
    </div>
  )
}

export { Root, Heading, Title, Description, InputGroup }
