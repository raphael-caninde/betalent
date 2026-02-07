import type { JSX } from 'react'
import { StatisticsBadge } from '../statistics-badge'
import { StatisticsBoxValue } from './statistics-box-value'

export interface StatisticsBoxStatisticsProps {
  value: string
  rate: number
  badgeType: React.ComponentProps<typeof StatisticsBadge>['type']
}
export function StatisticsBoxStatistics({
  rate,
  value,
  badgeType,
}: StatisticsBoxStatisticsProps): JSX.Element {
  return (
    <div className="flex w-full items-center justify-between">
      <StatisticsBoxValue>{value}</StatisticsBoxValue>
      <StatisticsBadge type={badgeType} rate={rate} />
    </div>
  )
}
