import { forwardRef } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'
import { cn } from '../cn'
import { Icons } from '../icons'
import type { ExcludeNull } from '../types'

const styles = tv({
  base: 'cm-top-bar-alert',
  variants: {
    colorScheme: {
      error: 'cm-top-bar-alert-red',
      alert: 'cm-top-bar-alert-yellow',
    },
  },
})

type AlertVariantProps = ExcludeNull<VariantProps<typeof styles>>

export interface AlertBarProps extends AlertVariantProps {
  message?: string
  link?: React.ReactNode
  width: string
  onClick: () => void
  ref?: React.RefObject<HTMLDivElement>
  className?: string
}

const icons: Record<NonNullable<AlertVariantProps['colorScheme']>, React.JSX.Element> = {
  alert: <Icons.Alert className="fill-yellow-700" />,
  error: <Icons.CloseCircle className="fill-red-800" />,
}

export const AlertBar = forwardRef<HTMLDivElement, AlertBarProps>(
  ({ message, link, width, onClick, className, colorScheme = 'alert' }, ref) => (
    <div
      className={cn(className, styles({ colorScheme }))}
      style={{ width }}
      data-cm-component="alert-top-bar"
      ref={ref}
    >
      <div className="flex gap-2">
        {icons[colorScheme]}
        <div>{message}</div>
        <div className="text-primary-800">{link}</div>
      </div>
      <button type="button" onClick={onClick}>
        <Icons.Close />
      </button>
    </div>
  ),
)
