import { StatisticsBadge } from '@clickmax/ui'
import { cn } from '@/shared/lib/classnames'
import { Loader } from '@/shared/ui/icons'

interface AnalyticsDataProps {
  title: string
  value: string
  percentage: number
  isLoading?: boolean
  className?: string
}

function getBadgeType(percent: number) {
  switch (true) {
    case percent > 0:
      return 'ascendent'
    case percent < 0:
      return 'descendent'
    default:
      return 'neutral'
  }
}

export function AnalyticsData({
  title,
  value,
  percentage,
  isLoading,
  className,
}: AnalyticsDataProps) {
  return (
    <div className={cn('flex w-full max-w-[204px] flex-col gap-2 pt-4', className)}>
      <p className="font-inter font-medium text-neutral-base text-xs">{title}</p>
      {isLoading ? (
        <div>
          <Loader className="animate-spin" />
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <p className="font-bold font-plus-jakarta-sans text-[16px] text-neutral-ultra-dark leading-[120%]">
            {value}
          </p>
          <StatisticsBadge
            type={getBadgeType(percentage)}
            rate={percentage}
            className="rounded-[122px] bg-[#00000005]"
          />
        </div>
      )}
    </div>
  )
}
