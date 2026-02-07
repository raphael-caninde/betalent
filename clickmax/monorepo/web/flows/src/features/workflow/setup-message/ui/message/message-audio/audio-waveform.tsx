import { Skeleton } from '@clickmax/ui'
import type { HTMLAttributes } from 'react'
import { forwardRef } from 'react'
import { cn } from '@/shared/lib/classnames'

interface AudioWaveformProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  isLoading?: boolean
  small?: boolean
}

export const AudioWaveform = forwardRef<HTMLDivElement, AudioWaveformProps>(
  ({ isLoading, small, className, ...props }, ref) => (
    <div ref={ref} className={cn('relative flex-1', className)} {...props}>
      {isLoading ? (
        <Skeleton className={cn('absolute h-4 w-full rounded-lg', small && 'h-3')} />
      ) : null}
    </div>
  ),
)

AudioWaveform.displayName = 'AudioWaveform'
