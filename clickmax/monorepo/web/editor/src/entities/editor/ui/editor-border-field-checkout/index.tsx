import { tv } from 'tailwind-variants'
import { cn } from '@/shared/lib/classnames'
import * as Icons from '@/shared/ui/icons'

type BorderTypes = 'borderTop' | 'borderLeft' | 'borderRight' | 'borderBottom'

export interface EditorBorderFieldCheckoutProps {
  borderTop: string
  borderLeft: string
  borderRight: string
  borderBottom: string
  handleChange: (path: BorderTypes, value: string) => void
}

const borderOptionStyle = tv({
  base: 'flex h-[29px] w-[29px] flex-col items-center justify-center rounded-lg border border-gray-500 text-xs font-semibold leading-6 text-gray-500 transition-colors duration-300 [&_svg]:h-6 [&_svg]:w-6 [&_svg]:stroke-gray-500',
  variants: {
    active: {
      true: 'border-primary-600 bg-gray-100 text-primary-600 [&_svg]:stroke-primary-600',
    },
  },
})

export function EditorBorderFieldCheckout({
  borderBottom,
  borderLeft,
  borderRight,
  borderTop,
  handleChange,
}: EditorBorderFieldCheckoutProps) {
  const isSelected = (value: string) => value !== 'none !important'

  const isSelectedAll = !borderBottom && !borderLeft && !borderRight && !borderTop

  const handleSelect = (borderPosition: BorderTypes, value: string) => {
    if (value !== 'none !important') {
      handleChange(borderPosition, value)
    } else {
      handleChange(borderPosition, '')
    }
  }

  const handleSelectAll = () => {
    if (isSelectedAll) {
      handleChange('borderBottom', 'none !important')
      handleChange('borderLeft', 'none !important')
      handleChange('borderRight', 'none !important')
      handleChange('borderTop', 'none !important')
    } else {
      handleChange('borderBottom', '')
      handleChange('borderLeft', '')
      handleChange('borderRight', '')
      handleChange('borderTop', '')
    }
  }

  return (
    <div className={cn('flex flex-col gap-4')}>
      <div className="flex justify-center">
        <button
          className={borderOptionStyle({
            active: isSelected(borderTop),
          })}
          onClick={() => {
            handleSelect('borderTop', borderTop)
          }}
        >
          <Icons.BorderTop />
        </button>
      </div>

      <div className="flex justify-center gap-4">
        <button
          className={borderOptionStyle({
            active: isSelected(borderLeft),
          })}
          onClick={() => {
            handleSelect('borderLeft', borderLeft)
          }}
        >
          <Icons.BorderLeft />
        </button>
        <button
          className={borderOptionStyle({
            active: isSelectedAll,
          })}
          onClick={handleSelectAll}
        >
          <Icons.BorderAll />
        </button>
        <button
          className={borderOptionStyle({
            active: isSelected(borderRight),
          })}
          onClick={() => {
            handleSelect('borderRight', borderRight)
          }}
        >
          <Icons.BorderRight />
        </button>
      </div>

      <div className="flex justify-center">
        <button
          className={borderOptionStyle({
            active: isSelected(borderBottom),
          })}
          onClick={() => {
            handleSelect('borderBottom', borderBottom)
          }}
        >
          <Icons.BorderBottom />
        </button>
      </div>
    </div>
  )
}
