import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/classnames'

interface ContainerProps {
  classname?: string
  isLoading?: boolean
  hasContent?: boolean
  children: ReactNode
  onClick?: () => void
}

export function MessageContainer({
  classname,
  isLoading,
  hasContent,
  children,
  onClick,
}: ContainerProps) {
  return (
    <div
      className={cn(
        'w-full rounded-lg outline-dashed outline-[1.5px] outline-gray-300 hover:outline-primary-500',
        {
          'outline-none': isLoading,
          'flex items-center rounded-lg rounded-b-none bg-[#F9FAFB] outline outline-[1.5px]':
            hasContent,
        },
        classname,
      )}
      onClick={onClick}
      onKeyDown={onClick}
    >
      {children}
    </div>
  )
}
