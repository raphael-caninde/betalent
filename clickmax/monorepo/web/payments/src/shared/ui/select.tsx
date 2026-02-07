import {
  Select as AriakitSelect,
  SelectItem,
  SelectPopover,
  SelectProvider,
  useSelectStore,
} from '@ariakit/react'
import type { FieldValues } from 'react-hook-form'
import { cn } from '@/shared/lib/classnames'
import { ChevronDown } from './icons'

interface SelectButtonProps {
  disabled?: boolean
  children?: React.ReactNode
}

export function SelectButton({ disabled, children }: SelectButtonProps) {
  return (
    <AriakitSelect
      disabled={disabled}
      className={cn(
        'h-[40px] rounded-[6px] border border-[#E4E4E7] bg-[#FFF] p-4 font-manrope font-medium text-sm leading-[150%] placeholder:text-[#B7C2D2]',
        'flex w-full items-center justify-between py-[7.5px] shadow-sm data-[state="open"]:border-primary-600',
      )}
    >
      {children}
      <ChevronDown />
    </AriakitSelect>
  )
}

interface SelectContentProps {
  onItemMouseEnter?: (value: string) => void
  onItemMouseLeave?: (value: string) => void
  options: Array<{ value: string; label: string }>
}

export function SelectContentBox({ children, className }: WindComponent) {
  return (
    <SelectPopover
      className={cn(
        'z-[11] max-h-[217px] w-full min-w-[8rem] overflow-hidden overflow-y-auto rounded-[4px] border border-gray-200 bg-white',
        className,
      )}
      sameWidth
      gutter={4}
    >
      {children}
    </SelectPopover>
  )
}

function SelectContent({ options, onItemMouseEnter, onItemMouseLeave }: SelectContentProps) {
  return (
    <SelectContentBox>
      {options.map(({ label, value: currentValue }) => (
        <SelectItem
          key={currentValue}
          value={currentValue}
          className={cn(
            'flex h-[40px] w-full cursor-pointer select-none items-center px-5 py-3 font-manrope font-medium text-sm leading-[150%] outline-none transition-colors duration-300 hover:bg-background hover:text-primary-600 aria-pressed:bg-gray-100',
            'disabled:pointer-events-none disabled:opacity-50 aria-[selected="true"]:text-primary-600',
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
  defaultSelected?: string
  id?: string
  label?: string
  error?: FieldValues
}

export const Select = ({
  options,
  disabled,
  defaultSelected,
  onItemMouseEnter,
  onItemMouseLeave,
  onValueChange,
  placeholder,
  value,
  error,
  ...props
}: SelectProps) => {
  const selectStore = useSelectStore({
    value,
    setValue: onValueChange,
    defaultValue: defaultSelected || '',
  })

  const selectedValue = selectStore.useState('value')
  const selectedItem = options.find((option) => option.value === selectedValue)

  return (
    <div className="flex w-full flex-col gap-3">
      <label
        htmlFor={props?.id}
        className="h-[10px] font-manrope font-medium text-[#2D2D2D] text-sm leading-[16.8px]"
      >
        {props.label}
      </label>
      <SelectProvider store={selectStore}>
        <SelectButton disabled={disabled}>
          {selectedItem ? selectedItem.label : placeholder}
        </SelectButton>

        <SelectContent
          options={options}
          onItemMouseEnter={onItemMouseEnter}
          onItemMouseLeave={onItemMouseLeave}
        />
      </SelectProvider>
      {error && (
        <p className="font-manrope font-medium text-red-800 text-sm leading-[150%]">
          {error.message ? error.message : 'Campo obrigatório'}
        </p>
      )}
    </div>
  )
}
