import type { JSX } from 'react'

export interface StatisticsBoxValueProps {
  children: React.ReactNode
}

export function StatisticsBoxValue({ children }: StatisticsBoxValueProps): JSX.Element {
  return (
    <p className="font-manrope font-semibold text-[32px] text-primary-800 leading-none">
      {children}
    </p>
  )
}
