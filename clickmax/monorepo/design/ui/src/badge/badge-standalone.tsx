import type { JSX } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'
import { cn } from '../cn'
import type { ExcludeNull, WindComponent } from '../types'

const styles = tv({
  base: 'cm-badge',
  variants: {
    colorScheme: {
      blue: 'cm-badge-blue',
      gray: 'cm-badge-gray',
      green: 'cm-badge-green',
      red: 'cm-badge-red',
      yellow: 'cm-badge-yellow',
    },
  },
})

export type BadgeProps = Required<ExcludeNull<VariantProps<typeof styles>>> & WindComponent

export function Badge({ children, colorScheme, className, ...props }: BadgeProps): JSX.Element {
  return (
    <span data-cm-component="badge" className={cn(className, styles({ colorScheme }))} {...props}>
      {children}
    </span>
  )
}
