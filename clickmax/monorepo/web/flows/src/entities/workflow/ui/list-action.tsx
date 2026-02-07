import type React from 'react'
import { cn } from '@/shared/lib/classnames'

interface ActionProps {
  children: React.ReactNode
  className?: string
}

const ActionBox = ({ children, className, ...props }: ActionProps) => (
  <div className={cn('space-y-1 px-2.5 pb-3 text-left', className)} {...props}>
    {children}
  </div>
)

const ActionTitle = ({ children, className, ...props }: ActionProps) => (
  <h1
    className={cn('max-w-[180px] text-wrap font-semibold text-[10px] text-gray-500', className)}
    {...props}
  >
    {children}
  </h1>
)

const ActionDetail = ({ children, className, ...props }: ActionProps) => (
  <div className={cn('w-max rounded-xl bg-gray-100 px-2 py-0.5', className)} {...props}>
    <p className="max-w-[180px] text-wrap font-bold text-[10px] text-black-base">{children}</p>
  </div>
)

export { ActionBox, ActionTitle, ActionDetail }
