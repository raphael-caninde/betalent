import { Box } from '../box'
import { Skeleton } from '../skeleton'
import type { StatisticsBadge } from '../statistics-badge'
import { StatisticsBoxHeading } from './statistics-box-heading'
import { StatisticsBoxStatistics } from './statistics-box-statistics'

export interface StatisticsBoxAssembledProps {
  title: string
  subtitle: string
  value: string
  rate: number
  badgeType: React.ComponentProps<typeof StatisticsBadge>['type']
  loading?: boolean
}

export function StatisticsBoxAssembled({
  title,
  subtitle,
  value,
  rate,
  badgeType,
  loading,
}: StatisticsBoxAssembledProps): React.JSX.Element {
  return loading ? (
    <Skeleton className="h-[168px]" />
  ) : (
    <Box.Root
      data-cm-component="statistics-box"
      className="flex h-[168px] flex-col shadow-box-shadow"
    >
      <StatisticsBoxHeading title={title} subtitle={subtitle} />
      <StatisticsBoxStatistics value={value} rate={rate} badgeType={badgeType} />
    </Box.Root>
  )
}
