import type { UseSelectProps } from 'downshift'
import type { JSX, ReactNode } from 'react'
import { cn } from '../cn'
import { SelectButton } from './select-button'
import { SelectList } from './select-list'
import { SelectRoot } from './select-root'

interface Item {
  id: string | number
  value: string
}

export interface SelectAssembledSelectProps extends UseSelectProps<Item> {
  items: Item[]
  placeholder: string
  icon?: ReactNode
  hasError?: boolean
  disabled?: boolean
}

export function SelectAssembled({
  items,
  placeholder,
  icon,
  disabled,
  hasError,
  ...props
}: SelectAssembledSelectProps): JSX.Element {
  return (
    <SelectRoot items={items} {...props}>
      <div className="relative">
        <SelectButton
          className={cn('bg-white')}
          icon={icon}
          disabled={disabled}
          placeholder={placeholder}
          hasError={hasError}
        />
        <SelectList hasError={hasError} className={cn('bg-white')} />
      </div>
    </SelectRoot>
  )
}
