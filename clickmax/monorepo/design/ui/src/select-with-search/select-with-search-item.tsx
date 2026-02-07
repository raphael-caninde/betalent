import { forwardRef } from 'react'
import { cn } from '../cn'
import { useComboboxContext } from './select-with-search-root'

interface Item {
  id: string
  value: string
}

export interface SelectWithSearchItemProps extends Item {
  index?: number
  className?: string
  isHighlighted?: boolean
  isDisabled?: boolean
}

export const SelectWithSearchItem = forwardRef<HTMLLIElement, SelectWithSearchItemProps>(
  ({ id, index, value, className, isHighlighted, isDisabled, ...rest }, ref) => {
    const context = useComboboxContext()

    if (!context) {
      throw new Error('The component must be used wrapped by the Root component')
    }

    return (
      <li
        ref={ref}
        data-cm-component={`select-item-${id}`}
        className={cn('cm-select-item h-8 px-4 py-2', className, {
          'cursor-pointer bg-[#0000000A]': isHighlighted,
        })}
        {...rest}
      >
        {value}
      </li>
    )
  },
)

SelectWithSearchItem.displayName = 'SelectWithSearchItem'
