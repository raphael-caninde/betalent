import type { JSX } from 'react'
import { useContext } from 'react'
import { cn } from '../cn'
import { SelectContext } from './select-root'

interface Item {
  id: string | number
  value: string
}

export interface SelectItemProps extends Item {
  className?: string
  index: number
}

export function SelectItem({ index, value, id, className }: SelectItemProps): JSX.Element {
  const context = useContext(SelectContext)

  if (!context) {
    throw new Error('The component must be used wrapped by the Root component')
  }

  const { getItemProps, highlightedIndex } = context

  return (
    <li
      data-state={highlightedIndex === index ? 'selected' : 'unselected'}
      data-cm-component={`select-item-${index}`}
      className={cn('cm-select-item', className)}
      {...getItemProps({ item: { id, value }, index })}
    >
      {value}
    </li>
  )
}
