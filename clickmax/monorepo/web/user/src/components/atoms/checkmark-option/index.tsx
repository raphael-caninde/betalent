import type { HTMLAttributes, ReactNode } from 'react'
import { cn } from '@/shared/lib/classnames'
import Icons from '../icons'

interface CheckmarkOptionProps extends HTMLAttributes<HTMLDivElement> {
  selected: boolean
  className?: string
  children: ReactNode
}

export default function CheckmarkOption({
  selected,
  className,
  children,
  ...props
}: CheckmarkOptionProps) {
  return (
    <div
      {...props}
      className={cn(
        'relative flex items-center rounded-full border border-gray-100 bg-gray-base px-5 py-[18px] hover:cursor-pointer hover:bg-gray-100',
        className,
      )}
    >
      <span className="mr-8 font-medium text-gray-700 text-sm">{children}</span>

      {selected ? (
        <Icons.CheckCircle className="absolute right-5 h-6 w-6 fill-green-800" />
      ) : (
        <div className="absolute right-5 h-6 w-6 rounded-full border border-gray-300 bg-gray-100" />
      )}
    </div>
  )
}
