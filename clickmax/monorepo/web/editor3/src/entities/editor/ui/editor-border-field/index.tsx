import type { Property } from 'grapesjs'
import { tv } from 'tailwind-variants'
import { cn } from '@/shared/lib/classnames'
import * as Icons from '@/shared/ui/icons'

export interface EditorBorderFieldProps {
  property: Property
}

const borderOptionStyle = tv({
  base: 'flex h-[29px] w-[29px] flex-col items-center justify-center rounded-lg border border-gray-500 text-xs font-semibold leading-6 text-gray-500 transition-colors duration-300 [&_svg]:h-6 [&_svg]:w-6 [&_svg]:stroke-gray-500',
  variants: {
    active: {
      true: 'border-primary-600 bg-gray-100 text-primary-600 [&_svg]:stroke-primary-600',
    },
  },
})

export function EditorBorderField({ property }: EditorBorderFieldProps) {
  const allProperties: Property[] = property.getProperties()
  const [topProp, leftProp, rightProp, bottomProp] = allProperties
  const top = topProp as Property
  const left = leftProp as Property
  const right = rightProp as Property
  const bottom = bottomProp as Property

  const isSelected = (propertyPosition: Property) => propertyPosition.getValue?.() !== 'none'

  const isSelectedAll =
    !top?.getValue() && !left?.getValue() && !right?.getValue() && !bottom?.getValue()

  const handleSelect = (propertyBorder: Property) => {
    if (propertyBorder.getValue() !== 'none') {
      propertyBorder.upValue('none !important')
    } else {
      propertyBorder.clear()
    }
  }

  const handleSelectAll = () => {
    if (isSelectedAll) {
      top?.upValue('none !important')
      left?.upValue('none !important')
      right?.upValue('none !important')
      bottom?.upValue('none !important')
    } else {
      top?.clear()
      left?.clear()
      right?.clear()
      bottom?.clear()
    }
  }

  return (
    <div className={cn('flex flex-col gap-4')}>
      <div className="flex justify-center">
        <button
          className={borderOptionStyle({
            active: isSelected(top),
          })}
          onClick={() => {
            handleSelect(top)
          }}
        >
          <Icons.BorderTop />
        </button>
      </div>

      <div className="flex justify-center gap-4">
        <button
          className={borderOptionStyle({
            active: isSelected(left),
          })}
          onClick={() => {
            handleSelect(left)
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
            active: isSelected(right),
          })}
          onClick={() => {
            handleSelect(right)
          }}
        >
          <Icons.BorderRight />
        </button>
      </div>

      <div className="flex justify-center">
        <button
          className={borderOptionStyle({
            active: isSelected(bottom),
          })}
          onClick={() => {
            handleSelect(bottom)
          }}
        >
          <Icons.BorderBottom />
        </button>
      </div>
    </div>
  )
}
