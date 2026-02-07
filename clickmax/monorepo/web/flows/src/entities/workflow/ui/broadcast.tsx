import type React from 'react'
import { cn } from '@/shared/lib/classnames'
import { PlusSquare } from '@/shared/ui/icons'

interface BroadcastProps {
  children: React.ReactNode
  className?: string
}

const BroadcastBox = ({ children, className, ...props }: BroadcastProps) => {
  return (
    <div
      className={cn(
        'flex min-h-11 flex-col gap-1 rounded-lg border border-gray-200 px-2 py-1',
        className,
      )}
      {...props}
    >
      {children}
    </div>
  )
}

const BroadcastContent = ({ children, className, ...props }: BroadcastProps) => {
  return (
    <div className={cn('flex items-center gap-2', className)} {...props}>
      <PlusSquare className="size-4" />
      {children}
    </div>
  )
}

const BroadcastDetails = ({ children, className, ...props }: BroadcastProps) => {
  return (
    <div className={cn('flex flex-col gap-0.5', className)} {...props}>
      {children}
    </div>
  )
}

const BroadcastTitle = ({ children, className, ...props }: BroadcastProps) => {
  return (
    <h1
      className={cn('max-w-[215px] text-wrap font-semibold text-[10px] text-gray-500', className)}
      {...props}
    >
      {children}
    </h1>
  )
}

const BroadcastType = ({ children, className, ...props }: BroadcastProps) => {
  return (
    <p
      className={cn('max-w-[180px] text-wrap font-bold text-[10px] text-black-base', className)}
      {...props}
    >
      {children}
    </p>
  )
}

const BroadcastSchedule = ({ children, className, ...props }: BroadcastProps) => {
  return (
    <time
      className={cn('max-w-[180px] text-wrap font-bold text-[9px] text-gray-400', className)}
      {...props}
    >
      {children}
    </time>
  )
}

export {
  BroadcastBox,
  BroadcastContent,
  BroadcastDetails,
  BroadcastTitle,
  BroadcastType,
  BroadcastSchedule,
}
