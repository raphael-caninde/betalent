import { cn } from '@/utils/classnames'
import { formatMinutes } from '@/utils/formatTime'

export function AudioDuration ({ duration, small }) {
  return (
    <span
      className={cn(
        'w-12 text-right text-[18px] font-semibold leading-6 text-black-base',
        small && 'w-8 text-[11px]'
      )}
    >
      {formatMinutes(duration)}
    </span>
  )
}
