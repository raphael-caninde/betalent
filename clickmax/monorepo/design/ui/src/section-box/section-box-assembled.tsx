import type { JSX, ReactNode } from 'react'
import { Box } from '../box'
import { cn } from '../cn'
import { SectionBoxHeading } from './section-box-heading'

export interface SectionBoxAssembledProps {
  title: ReactNode
  subtitle?: ReactNode
  children: ReactNode
  loading?: boolean
  rootClassName?: string
  headingClassName?: string
}

export function SectionBoxAssembled({
  title,
  subtitle,
  loading,
  rootClassName,
  children,
  headingClassName,
}: SectionBoxAssembledProps): JSX.Element {
  return (
    <Box.Root
      loading={loading}
      className={cn('flex justify-between shadow-box-shadow', rootClassName)}
      data-cm-component="section-box"
    >
      <SectionBoxHeading title={title} subtitle={subtitle} headingClassName={headingClassName} />
      <div className="flex w-full max-w-[744px] flex-col font-manrope">{children}</div>
    </Box.Root>
  )
}
