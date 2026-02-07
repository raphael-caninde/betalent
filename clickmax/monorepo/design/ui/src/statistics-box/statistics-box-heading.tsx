import type { JSX } from 'react'
import { Box } from '../box'

export interface StatisticsBoxHeadingProps {
  title: React.ReactNode
  subtitle: React.ReactNode
}

export function StatisticsBoxHeading({ subtitle, title }: StatisticsBoxHeadingProps): JSX.Element {
  return (
    <div data-cm-component="statistics-box-heading">
      <Box.Title className="mb-3 leading-none">{title}</Box.Title>
      <Box.BodyText className="mb-8 leading-none">{subtitle}</Box.BodyText>
    </div>
  )
}
