import type { ReactNode } from 'react'
import Icons from '../icons'
import Tooltip from '../tooltip'

interface ChipProps {
  children: ReactNode
  className?: string
  size?: 'small' | 'medium'
  badgeColor?: string
  onDelete?: () => void
  [key: string]: any
}

export function Tag({
  children,
  className,
  size = 'medium',
  badgeColor,
  onDelete,
  ...props
}: ChipProps) {
  return (
    <Tooltip message={String(children)}>
      <div {...props} className="flex h-6 items-center gap-1 rounded-full bg-neutral-900 px-3 py-1">
        <p className="text-center font-inter font-medium text-[#F4F5F5] text-[10px]">{children}</p>

        {onDelete ? (
          <button type="button" onClick={() => onDelete()}>
            <Icons.Close width={8} height={8} className="stroke-[#F4F5F5]" />
          </button>
        ) : null}
      </div>
    </Tooltip>
  )
}
