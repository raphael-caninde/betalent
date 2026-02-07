import Skeleton from '@/components/atoms/Skeleton'
import { cn } from '@/utils/classnames'
import { forwardRef } from 'react'

export const AudioWaveform = forwardRef(
  ({ isLoading, small, className, ...props }, ref) => (
    <div ref={ref} className={cn('relative flex-1', className)} {...props}>
      {isLoading
        ? (
        <Skeleton.Generic
          className={cn('absolute h-4 w-full rounded-lg', small && 'h-3')}
        />
          )
        : null}
    </div>
  )
)

AudioWaveform.displayName = 'AudioWaveform'
