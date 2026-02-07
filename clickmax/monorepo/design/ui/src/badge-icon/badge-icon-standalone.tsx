import { cloneElement, forwardRef } from 'react'
import { tv, type VariantProps } from 'tailwind-variants'
import { cn } from '../cn'

const _internals = {
  'data-cm-component': 'badge-icon',
}

const styles = tv({
  base: 'cm-badge-icon',
  variants: {
    size: {
      small: 'cm-badge-icon-small',
      medium: 'cm-badge-icon-medium',
      large: 'cm-badge-icon-large',
    },
    colorScheme: {
      light: 'cm-badge-icon-light',
      dark: 'cm-badge-icon-dark',
    },
  },
  defaultVariants: {
    colorScheme: 'light',
    size: 'large',
  },
})

export type ExcludeNull<T> = {
  [U in keyof T]: Exclude<T[U], null>
}

export type BadgeIconVariantProps = ExcludeNull<VariantProps<typeof styles>>

export type DefaultBadgeIconProps = {
  className?: string
  children: JSX.Element
} & BadgeIconVariantProps

export const BadgeIcon = forwardRef<HTMLDivElement, DefaultBadgeIconProps>(
  ({ size, colorScheme, className: externalClassName, children }, ref) => {
    return (
      <div
        ref={ref}
        {..._internals}
        className={cn(styles({ colorScheme, size }), externalClassName)}
      >
        <div data-type="content" className="cm-badge-icon-content">
          <svg
            data-type="bg-icon"
            className="cm-badge-icon-bg-icon"
            width="28"
            height="28"
            viewBox="0 0 28 28"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g clipPath="url(#clip0_315_1349)">
              <rect
                x="0.15"
                y="0.15"
                width="9.7"
                height="9.7"
                stroke="currentColor"
                strokeWidth="0.3"
              />
              <rect
                x="10.15"
                y="0.15"
                width="9.7"
                height="9.7"
                stroke="currentColor"
                strokeWidth="0.3"
              />
              <rect
                x="20.15"
                y="0.15"
                width="9.7"
                height="9.7"
                stroke="currentColor"
                strokeWidth="0.3"
              />
              <rect
                x="0.15"
                y="10.15"
                width="9.7"
                height="9.7"
                stroke="currentColor"
                strokeWidth="0.3"
              />
              <rect
                x="10.15"
                y="10.15"
                width="9.7"
                height="9.7"
                stroke="currentColor"
                strokeWidth="0.3"
              />
              <rect
                x="20.15"
                y="10.15"
                width="9.7"
                height="9.7"
                stroke="currentColor"
                strokeWidth="0.3"
              />
              <rect
                x="0.15"
                y="20.15"
                width="9.7"
                height="9.7"
                stroke="currentColor"
                strokeWidth="0.3"
              />
              <rect
                x="10.15"
                y="20.15"
                width="9.7"
                height="9.7"
                stroke="currentColor"
                strokeWidth="0.3"
              />
              <rect
                x="20.15"
                y="20.15"
                width="9.7"
                height="9.7"
                stroke="currentColor"
                strokeWidth="0.3"
              />
            </g>
            <defs>
              <clipPath id="clip0_315_1349">
                <path
                  d="M0 14C0 6.26801 6.26801 0 14 0V0C21.732 0 28 6.26801 28 14V14C28 21.732 21.732 28 14 28V28C6.26801 28 0 21.732 0 14V14Z"
                  fill="white"
                />
              </clipPath>
            </defs>
          </svg>
          <div data-type="bg" className="cm-badge-icon-bg" />

          {cloneElement(children, {
            className: cn('cm-badge-icon-icon', children.props?.className),
            'data-type': 'icon',
          })}
        </div>
      </div>
    )
  },
)
