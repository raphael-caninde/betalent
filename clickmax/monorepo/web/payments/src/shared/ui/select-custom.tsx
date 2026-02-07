import {
  Select as AriakitSelect,
  SelectItem,
  SelectPopover,
  SelectProvider,
  useSelectStore,
} from '@ariakit/react'
import type { CSSProperties } from 'react'
import type { FieldValues } from 'react-hook-form'
import { cn } from '@/shared/lib/classnames'
import { InputStyleFormatter, removeOpacityHexColor } from '../lib/input-style-formatter'
import { useConfigs } from '../model/use-configs'
import { ChevronDown } from './icons'

interface SelectButtonProps {
  disabled?: boolean
  children?: React.ReactNode
  style?: CSSProperties
}

export function SelectButton({
  disabled,
  children,

  ...props
}: SelectButtonProps) {
  const { configs } = useConfigs()

  const inputStyles = InputStyleFormatter({ configs, isFocused: false })

  return (
    <AriakitSelect
      disabled={disabled}
      className={cn(
        'min-h-[40px] rounded-[4px] border border-[#D7DDE6] bg-[#FFF] p-4 font-manrope font-medium text-sm leading-[150%] shadow-sm placeholder:text-[#B7C2D2]',
        'flex w-full items-center justify-between py-[7.5px] data-[state="open"]:border-primary-600',
      )}
      {...props}
      style={inputStyles}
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
  const { configs } = useConfigs()

  const contentStyles: CSSProperties = {
    backgroundColor: removeOpacityHexColor(configs.general.inputs.color.backgroundColor),
    borderBottom: configs.general.inputs.border.borderBottom,
    borderLeft: configs.general.inputs.border.borderLeft,
    borderTop: configs.general.inputs.border.borderTop,
    borderRight: configs.general.inputs.border.borderRight,
    borderColor: configs.general.inputs.border.borderColor,
    borderStyle: configs.general.inputs.border.borderStyle,
    borderWidth: configs.general.inputs.border.borderWidth,
    borderBottomLeftRadius: configs.general.inputs.borderRadius.bottomLeft,
    borderBottomRightRadius: configs.general.inputs.borderRadius.bottomRight,
    borderTopLeftRadius: configs.general.inputs.borderRadius.topLeft,
    borderTopRightRadius: configs.general.inputs.borderRadius.topRight,
  }

  return (
    <SelectPopover
      className={cn(
        'z-[11] max-h-[217px] w-full min-w-[8rem] overflow-hidden overflow-y-auto',
        className,
      )}
      sameWidth
      gutter={4}
      style={contentStyles}
    >
      {children}
    </SelectPopover>
  )
}

function SelectContent({ options, onItemMouseEnter, onItemMouseLeave }: SelectContentProps) {
  const { configs } = useConfigs()

  const itemStyles = {
    '--select-hover-item-background': configs.general.inputs.color.backgroundActiveColor,
    '--select-hover-item-color': configs.general.inputs.typography.fontColor,
    color: configs.general.inputs.typography.fontColor,
  }

  return (
    <SelectContentBox>
      {options.map(({ label, value: currentValue }) => (
        <SelectItem
          key={currentValue}
          value={currentValue}
          className={cn(
            'select-custom-item flex min-h-[56px] w-full cursor-pointer select-none items-center px-5 py-3 font-manrope font-medium text-sm leading-[150%] outline-none transition-colors duration-300 hover:bg-[--select-hover-item-background] hover:text-[--select-hover-item-color] aria-pressed:bg-gray-100',
            'disabled:pointer-events-none disabled:opacity-50 aria-[selected="true"]:text-[--select-hover-item-color]',
          )}
          onMouseEnter={() => onItemMouseEnter?.(currentValue)}
          onMouseLeave={() => onItemMouseLeave?.(currentValue)}
          onClick={() => onItemMouseLeave?.(currentValue)}
          style={itemStyles as CSSProperties}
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

export const SelectCustom = ({
  options,
  disabled,
  onItemMouseEnter,
  onItemMouseLeave,
  onValueChange,
  placeholder,
  value,
  error,
  defaultSelected,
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
