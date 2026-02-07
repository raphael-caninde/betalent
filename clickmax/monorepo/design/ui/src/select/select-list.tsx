import type { UseSelectPropGetters, UseSelectProps } from 'downshift'
import { type JSX, useContext } from 'react'
import { cn } from '../cn'
import { SelectItem } from './select-item'
import { SelectContext } from './select-root'

interface Item {
  id: string | number
  value: string
}

interface ListItemProps extends UseSelectPropGetters<Item>, UseSelectProps<Item> {
  items: Item[]
  highlightedIndex: number
}

export interface SelectListProps {
  className?: string
  children?: (props: ListItemProps) => JSX.Element[]
  hasError?: boolean
}

export function SelectList({
  className,
  children,
  hasError,
  ...props
}: SelectListProps): React.JSX.Element {
  const context = useContext(SelectContext)

  if (!context) {
    throw new Error('The component must be used wrapped by the Root component')
  }

  const {
    isOpen,
    getMenuProps,
    items,
    highlightedIndex,
    getItemProps,
    getToggleButtonProps,
    getLabelProps,
    selectedItem,
  } = context

  return (
    <ul
      data-cm-component="select-list"
      className={cn('cm-select-list', { hidden: !isOpen }, className)}
      data-error={hasError}
      {...props}
      {...getMenuProps()}
    >
      {isOpen &&
        (children
          ? children({
              items,
              highlightedIndex,
              getItemProps,
              getToggleButtonProps,
              getLabelProps,
              getMenuProps,
              selectedItem,
            })
          : items.map((item, index) => (
              <SelectItem
                className="truncate py-2 pr-4 pl-11"
                id={item.id}
                index={index}
                value={item.value}
                key={item.id}
              />
            )))}
    </ul>
  )
}
