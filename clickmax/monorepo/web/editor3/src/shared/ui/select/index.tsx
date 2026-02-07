import {
  Select as AriakitSelect,
  SelectItem,
  SelectPopover,
  SelectProvider,
  useSelectStore,
} from '@ariakit/react'
import { forwardRef } from 'react'
import { cn } from '@/shared/lib/classnames'
import type { Option } from '@/shared/model/contracts'
import { inputClassNames } from '@/shared/ui/input'
import { ChevronDown } from '../icons'

interface SelectButtonProps {
  disabled?: boolean
  children?: React.ReactNode
  className?: string
}

export const SelectButton = forwardRef<HTMLButtonElement, SelectButtonProps>(
  ({ disabled, children, className }, ref) => {
    return (
      <AriakitSelect
        ref={ref}
        disabled={disabled}
        className={cn(
          inputClassNames,
          `flex w-full items-center justify-between py-[7.5px] data-[state="open"]:border-primary-600 ${
            className ? className : ''
          }`,
        )}
      >
        {children}

        <ChevronDown className="h-6 w-6 stroke-gray-900" />
      </AriakitSelect>
    )
  },
)

SelectButton.displayName = 'SelectButton'

interface SelectContentProps {
  onItemMouseEnter?: (value: string) => void
  onItemMouseLeave?: (value: string) => void
  options: Array<Option>
}

export function SelectContentBox({ children, className }: WindComponent) {
  return (
    <SelectPopover
      className={cn(
        'z-[11] max-h-[200px] min-w-[8rem] overflow-hidden overflow-y-auto rounded-2xl border border-gray-200 bg-white',
        className,
      )}
      sameWidth
      gutter={1}
    >
      {children}
    </SelectPopover>
  )
}

function SelectContent({ options, onItemMouseEnter, onItemMouseLeave }: SelectContentProps) {
  return (
    <SelectContentBox>
      {options.map(({ label, value: currentValue, className }) => (
        <SelectItem
          key={currentValue}
          value={currentValue}
          className={cn(
            'w-full cursor-pointer select-none px-4 py-2.5 font-bold text-xs outline-none transition-colors duration-300 hover:text-primary-600',
            'disabled:pointer-events-none disabled:opacity-50 aria-[selected="true"]:text-primary-600',
            className,
          )}
          onMouseEnter={() => onItemMouseEnter?.(currentValue)}
          onMouseLeave={() => onItemMouseLeave?.(currentValue)}
          onClick={() => onItemMouseLeave?.(currentValue)}
        >
          {label}
        </SelectItem>
      ))}
    </SelectContentBox>
  )
}

interface BaseProps extends SelectContentProps {
  placeholder?: string
  disabled?: boolean
}

export interface SelectProps extends BaseProps {
  value?: string
  onValueChange?: (value: string) => void
  className?: string
}

export const Select = forwardRef<HTMLButtonElement, SelectProps>(
  (
    {
      options,
      disabled,
      onItemMouseEnter,
      onItemMouseLeave,
      onValueChange,
      placeholder,
      value,
      className,
    },
    ref,
  ) => {
    const selectStore = useSelectStore({
      value: value ?? '',
      setValue: onValueChange,
    })

    const selectedValue = selectStore.useState('value')
    const selectedItem = options.find((option) => option.value === selectedValue)

    return (
      <SelectProvider store={selectStore}>
        <SelectButton ref={ref} disabled={disabled} className={className}>
          {selectedItem ? selectedItem.label : placeholder}
        </SelectButton>

        <SelectContent
          options={options}
          onItemMouseEnter={onItemMouseEnter}
          onItemMouseLeave={onItemMouseLeave}
        />
      </SelectProvider>
    )
  },
)

Select.displayName = 'Select'

export interface MultiSelectProps extends BaseProps {
  values?: Array<string>
  onValueChange?: (value: Array<string>) => void
}

export function MultiSelect({
  options,
  disabled,
  onItemMouseEnter,
  onItemMouseLeave,
  onValueChange,
  placeholder,
  values = [],
}: MultiSelectProps) {
  const selectStore = useSelectStore({
    value: values,
    setValue: onValueChange,
  })

  const selectedItems = options.filter((option) => values.includes(option.value))

  return (
    <SelectProvider store={selectStore}>
      <SelectButton disabled={disabled}>
        {(() => {
          const totalSelected = selectedItems.length

          if (totalSelected > 0) {
            return `${totalSelected} ${totalSelected === 1 ? 'item' : 'itens'}`
          }

          return placeholder
        })()}
      </SelectButton>

      <SelectContent
        options={options}
        onItemMouseEnter={onItemMouseEnter}
        onItemMouseLeave={onItemMouseLeave}
      />
    </SelectProvider>
  )
}
