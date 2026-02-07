import type { CSSProperties } from 'react'

export type Option = {
  value: string
  label: React.JSX.Element | string
  className?: string
}

export type RequiredCSSProperties<T extends keyof CSSProperties> = Exclude<
  CSSProperties[T],
  undefined
>
