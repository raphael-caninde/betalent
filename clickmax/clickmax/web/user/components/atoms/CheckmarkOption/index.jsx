'use client'

import { cn } from '@/utils/classnames'
import LocalIcons from '@/components/atoms/Icons'

export default function CheckmarkOption ({
  selected,
  className,
  children,
  ...props
}) {
  return (
    <div
      {...props}
      className={cn(
        'relative flex items-center rounded-full border border-gray-100 bg-gray-base px-5 py-[18px] hover:cursor-pointer hover:bg-gray-100',
        className
      )}
    >
      <span className="text-sm font-medium text-gray-700 mr-8">{children}</span>

      {selected
        ? <LocalIcons.CheckCircle className="absolute right-5 h-6 w-6 fill-green-800" />
        : <div className="absolute right-5 h-6 w-6 rounded-full border border-gray-300 bg-gray-100" />
      }
    </div>
  )
}
