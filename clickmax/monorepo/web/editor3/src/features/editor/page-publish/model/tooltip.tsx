import type React from 'react'
import { useState } from 'react'
import { cn } from '@/shared/lib/classnames'

interface TooltipProps {
  message: string
  children: React.ReactNode
  side?: 'top' | 'bottom' | 'left' | 'right'
  disabled?: boolean
}

export const TooltipV2: React.FC<TooltipProps> = ({
  message,
  children,
  side = 'top',
  disabled,
}) => {
  const [visible, setVisible] = useState(false)

  if (disabled) return <>{children}</>

  return (
    <div
      className="relative flex items-center"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          className={cn(
            'absolute z-10 rounded bg-black-base p-2 font-manrope font-medium text-white text-xs leading-4',
            {
              'bottom-full mb-2': side === 'top',
              'top-full mt-2': side === 'bottom',
              'right-full mr-2': side === 'left',
              'left-full ml-2': side === 'right',
            },
          )}
        >
          {message}
        </div>
      )}
    </div>
  )
}
