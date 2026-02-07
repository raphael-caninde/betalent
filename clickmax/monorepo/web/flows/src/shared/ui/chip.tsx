import { forwardRef, type HTMLAttributes } from 'react'
import type { VariantProps } from 'tailwind-variants'
import { tv } from 'tailwind-variants'
import { displayColor } from '@/shared/lib/color-helpers'
import { X } from '@/shared/ui/icons'
import { Tooltip } from '@/shared/ui/tooltip'

const chip = tv({
  slots: {
    root: 'flex w-max min-w-0 items-center rounded-full bg-gray-100',
    badge: 'rounded-full',
    text: 'overflow-hidden text-ellipsis whitespace-nowrap font-bold text-black-base',
    btn: 'cursor-pointer',
    btnIcon: 'text-gray-400 hover:text-gray-500',
  },
  variants: {
    size: {
      small: {
        root: 'gap-1 px-2 py-0.5',
        badge: 'min-h-2 min-w-2',
        text: 'max-w-[180px] text-[10px]',
      },
      medium: {
        root: 'gap-2 px-3 py-1',
        badge: 'min-h-3 min-w-3',
        text: 'text-sm',
      },
    },
  },
  defaultVariants: { size: 'small' },
})

interface ChipProps extends HTMLAttributes<HTMLDivElement>, VariantProps<typeof chip> {
  badgeColor?: string
  onDelete?: () => void
  textClassName?: string
}

export const Chip = forwardRef<HTMLDivElement, ChipProps>(
  ({ children, className, size, badgeColor, onDelete, textClassName, ...props }, ref) => {
    const { root, badge, text, btn, btnIcon } = chip({ size })
    return (
      <Tooltip
        arrow
        arrowClassName="fill-gray-200"
        className="border-none bg-gray-100 py-2 shadow-md"
        message={<span className="font-bold">{children}</span>}
      >
        <div {...props} className={root({ className })} ref={ref}>
          {badgeColor ? <ChipBadge color={badgeColor} className={badge()} /> : null}

          <p className={text({ className: textClassName })}>{children}</p>

          {onDelete ? (
            <button type="button" onClick={() => onDelete()} className={btn()}>
              <X className={btnIcon()} />
            </button>
          ) : null}
        </div>
      </Tooltip>
    )
  },
)

interface ChipBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  color?: string
}

function ChipBadge({ style, color = '#000000', ...props }: ChipBadgeProps) {
  return <span style={{ ...style, backgroundColor: displayColor(color) }} {...props} />
}
