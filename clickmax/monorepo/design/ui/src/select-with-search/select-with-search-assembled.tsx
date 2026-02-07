import type { UseMultipleSelectionProps } from 'downshift'
import type { JSX, ReactNode } from 'react'
import { cn } from '../cn'
import { SelectWithSearchButton } from './select-with-search-button'
import { SelectWithSearchList } from './select-with-search-list'
import { SelectWithSearchRoot } from './select-with-search-root'

interface Item {
  id: string
  value: string
}

export interface SelectWithSearchAssembledProps extends UseMultipleSelectionProps<Item> {
  items: Item[]
  placeholder: string
  icon?: ReactNode
  hasError?: boolean
  disabled?: boolean
  createLabel?: string
  noItemsLabel: string
  onCreate?: (value: string) => void
  onInputChange?: (value: string) => void
  onScrollBottom?: () => void
  onChange: (items: Item[]) => void
}

export function SelectWithSearchAssembled({
  items,
  placeholder,
  icon,
  disabled,
  createLabel,
  noItemsLabel,
  hasError,
  onCreate,
  onInputChange,
  onScrollBottom,
  onChange,
  ...props
}: SelectWithSearchAssembledProps): JSX.Element {
  return (
    <SelectWithSearchRoot
      items={items}
      onChange={onChange}
      onInputChange={onInputChange}
      selectedItems={props.selectedItems ?? []}
      {...props}
    >
      <div className="relative w-full">
        <SelectWithSearchButton
          className={cn('bg-white')}
          disabled={disabled}
          placeholder={placeholder}
          hasError={hasError}
          {...props}
        />
        <SelectWithSearchList
          hasError={hasError}
          onCreate={onCreate}
          onScrollBottom={onScrollBottom}
          createLabel={createLabel}
          noItemsLabel={noItemsLabel}
          {...props}
        />
      </div>
    </SelectWithSearchRoot>
  )
}
