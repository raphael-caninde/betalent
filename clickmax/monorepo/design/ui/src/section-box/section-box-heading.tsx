import type { JSX } from 'react'
import { Box } from '../box'
import { cn } from '../cn'

export interface SectionBoxHeadingProps {
  title: React.ReactNode
  subtitle?: React.ReactNode
  headingClassName?: string
}

export function SectionBoxHeading({
  subtitle,
  title,
  headingClassName,
}: SectionBoxHeadingProps): JSX.Element {
  return (
    <div
      data-cm-component="section-box-heading"
      className={cn('w-full max-w-[744px] font-manrope', headingClassName)}
    >
      <Box.Title>{title}</Box.Title>
      <div className="pt-4">
        <Box.ItemSubtitle>{subtitle}</Box.ItemSubtitle>
      </div>
    </div>
  )
}
