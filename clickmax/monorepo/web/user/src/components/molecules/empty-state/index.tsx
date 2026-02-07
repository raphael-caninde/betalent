import type React from 'react'
import { cn } from '@/shared/lib/classnames'

type EmptyStateProps = {
  title: string
  subtitle?: string
  showImage?: boolean
  className?: string
  titleClassName?: string
  children?: React.ReactNode | React.ReactNode[]
}

export function EmptyState({
  title,
  subtitle,
  className,
  titleClassName,
  showImage = true,
  children,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'mx-auto flex w-full max-w-[470px] flex-col items-center justify-center gap-6 py-[61px] text-center',
        className,
      )}
    >
      <img
        className={cn('hidden h-auto w-full max-w-[147px] pb-2', {
          block: showImage,
        })}
        src="/images/empty-state.webp"
        alt="Empty State"
      />
      <div className="flex flex-col items-center gap-2">
        <h1 className={cn('font-bold text-[#1F2123] text-base', titleClassName)}>{title}</h1>
        <p className="flex font-semibold text-base text-gray-700 empty:hidden">{subtitle}</p>
      </div>
      <div className="flex w-full flex-col items-center gap-1.5 empty:hidden">{children}</div>
    </div>
  )
}
