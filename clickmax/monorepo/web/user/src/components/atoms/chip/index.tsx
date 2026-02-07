import type { ReactNode } from 'react'
import { tv } from 'tailwind-variants'
import Icons from '../icons'
import Tooltip from '../tooltip'

const chip = tv({
  slots: {
    root: 'flex w-max rounded-full bg-gray-100 items-center shadow',
    badge: 'rounded-full shrink-0 outline outline-1 outline-gray-400',
    text: 'text-wrap font-bold leading-none text-primary-900 truncate',
    btn: 'cursor-pointer',
    btnIcon: 'stroke-gray-400 transition-all hover:stroke-gray-500',
  },
  variants: {
    size: {
      small: {
        root: 'gap-2 pl-1.5 pr-2 py-1.5 max-w-[180px]',
        badge: 'w-4 h-4',
        text: 'text-[10px] leading-[14px]',
      },
      medium: {
        root: 'py-2 pr-3 pl-2 gap-2 max-w-[210px]',
        badge: 'h-5 w-5',
        text: 'text-xs',
      },
    },
    deletable: { true: '', false: '' },
  },
  compoundVariants: [
    {
      deletable: true,
      size: 'small',
      className: {
        root: 'pr-1.5 max-w-[200px]',
      },
    },
    {
      deletable: true,
      size: 'medium',
      className: {
        root: 'pr-3 max-w-[230px]',
      },
    },
  ],
  defaultVariants: { size: 'medium', deletable: false },
})

interface ChipProps {
  children: ReactNode
  className?: string
  size?: 'small' | 'medium'
  badgeColor?: string
  onDelete?: () => void
  [key: string]: any
}

export function Chip({
  children,
  className,
  size = 'medium',
  badgeColor,
  onDelete,
  ...props
}: ChipProps) {
  const { root, badge, text, btn, btnIcon } = chip({
    size,
    deletable: !!onDelete,
  })

  const iconSize = size === 'medium' ? 10 : 8

  return (
    <Tooltip message={String(children)}>
      <div {...props} className={root({ className })}>
        {badgeColor ? (
          <span style={{ backgroundColor: badgeColor }} color={badgeColor} className={badge()} />
        ) : null}

        <p className={text()}>{children}</p>

        {onDelete ? (
          <button type="button" onClick={() => onDelete()} className={btn()}>
            <Icons.Close width={iconSize} height={iconSize} className={btnIcon()} />
          </button>
        ) : null}
      </div>
    </Tooltip>
  )
}
