import type { ComponentProps, JSX } from 'react'
import { Badge } from '../badge'
import { AscendentArrow, DescendentArrow, NeutralArrow } from '../icons/icons-standalone'

export interface StatisticsBadgeProps {
  className?: string
  rate?: number
  type: 'ascendent' | 'descendent' | 'neutral'
}

export function StatisticsBadge({ rate = 0, className, type }: StatisticsBadgeProps): JSX.Element {
  const icons: Record<StatisticsBadgeProps['type'], JSX.Element> = {
    ascendent: <AscendentArrow className="fill-primary-500 stroke-primary-500" />,
    descendent: <DescendentArrow className="fill-red-800 stroke-red-800" />,
    neutral: <NeutralArrow className="stroke-gray-700" />,
  }

  const colorSchemes: Record<
    StatisticsBadgeProps['type'],
    ComponentProps<typeof Badge>['colorScheme']
  > = {
    ascendent: 'green',
    descendent: 'red',
    neutral: 'gray',
  }

  return (
    <Badge
      colorScheme={colorSchemes[type]}
      className={className}
      data-cm-component="statistics-badge"
    >
      {icons[type]} {rate.toFixed(2)}%
    </Badge>
  )
}
