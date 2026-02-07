import type { HTMLAttributes } from 'react'
import { cn } from '@/shared/lib/classnames'
import { CheckCircle } from '@/shared/ui/icons'

interface CheckmarkOptionProps extends HTMLAttributes<HTMLDivElement> {
  selected?: boolean
}

export function CheckmarkOption({ selected, className, children, ...props }: CheckmarkOptionProps) {
  return (
    <div
      {...props}
      className={cn(
        'flex w-full items-center gap-4 rounded-xl border border-gray-100 bg-gray-base px-5 py-[18px] hover:cursor-pointer hover:bg-gray-100',
        className,
      )}
    >
      {selected ? (
        <CheckCircle className="right-4 h-8 w-8 fill-green-800" />
      ) : (
        <div className="right-5 h-6 w-6 rounded-full border border-gray-300 bg-gray-100" />
      )}

      <span className="font-medium text-gray-700 text-sm">{children}</span>
    </div>
  )
}
