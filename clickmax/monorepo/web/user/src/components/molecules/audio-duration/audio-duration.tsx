import { cn } from '@/shared/lib/classnames'
import { secondsToMinutesDisplay } from '@/shared/lib/time-helpers'

interface AudioDurationProps {
  duration: number
  small?: boolean
}

export function AudioDuration({ duration, small }: AudioDurationProps) {
  return (
    <span
      className={cn(
        'w-10 text-right font-semibold text-[18px] text-black-base leading-6',
        small && 'w-6 text-[9px]',
      )}
    >
      {secondsToMinutesDisplay(duration)}
    </span>
  )
}
