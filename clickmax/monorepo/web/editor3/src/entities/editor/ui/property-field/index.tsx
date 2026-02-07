// TODO: criar select base com o radix e substituir o select do EditorNumericInput

import * as Ariakit from '@ariakit/react'
import * as PrimitiveCheckbox from '@radix-ui/react-checkbox'
import { useDebounce } from '@uidotdev/usehooks'
import { useEffect, useMemo, useState } from 'react'
import { tv } from 'tailwind-variants'
import { cn } from '@/shared/lib/classnames'
import type { Option } from '@/shared/model/contracts'
import { Check } from '@/shared/ui/icons'
import { Input } from '@/shared/ui/input'
import { SelectButton, SelectContentBox } from '@/shared/ui/select'
import { Tooltip } from '@/shared/ui/tooltip'
import { EditorNumericInput } from '../editor-numeric-input'
import { EditorHorizontalSeparateSlider, EditorHorizontalSlider } from '../editor-slider'

interface UploadImageProps extends JustChildren {
  onClick: () => void
}

export function UploadImage({ children, onClick }: UploadImageProps) {
  return (
    <div className="flex items-center justify-center">
      <button
        type="button"
        className="cm-text-default w-full rounded-3xl border border-primary-200 bg-gray-100 px-12 py-2.5 font-bold text-primary-600"
        onClick={onClick}
      >
        {children}
      </button>
    </div>
  )
}

export function GroupDivider({ children }: JustChildren) {
  return (
    <p className="flex-grow border-t border-t-gray-200 px-5 py-5 font-extrabold text-black-base text-xs uppercase first:border-0">
      {children}
    </p>
  )
}

interface OptionsProps {
  options: Array<Option>
  onSelect: (value: string) => void
  selected: string
}

const condensedOptionStyle = tv({
  slots: {
    root: 'flex items-center gap-5',
    list: 'flex w-full rounded-2xl border border-gray-200 bg-white',
    item: 'w-full',
    button:
      'flex h-full w-full flex-col items-center justify-center rounded-2xl border border-transparent px-4 py-[7px] text-xs font-semibold leading-6 text-gray-500 transition-colors duration-300 [&_svg]:h-6 [&_svg]:w-6',
  },
  variants: {
    active: {
      true: {
        button: 'border-primary-600 bg-gray-100',
      },
    },
  },
})

const condensedCheckoutOptionStyle = tv({
  slots: {
    root: 'flex items-center gap-5',
    list: 'flex w-full gap-4 rounded-[64px] bg-gray-100 px-2 py-1',
    item: 'w-full',
    button:
      'flex h-full w-full flex-col items-center justify-center rounded-[32px] border border-transparent px-6 py-3 text-xs font-semibold leading-6 text-gray-500 transition-colors duration-300 [&_svg]:h-6 [&_svg]:w-6',
  },
  variants: {
    active: {
      true: {
        button: 'border-gray-300 bg-white text-black-base',
      },
    },
  },
})

export function OptionsCondensed({ options, onSelect, selected }: OptionsProps) {
  const styles = condensedOptionStyle()

  return (
    <div className={styles.root()}>
      <ul className={styles.list()}>
        {options.map(({ label, value, className }) => (
          <li key={value} className={styles.item({ className })}>
            <button
              type="button"
              onClick={() => onSelect(value)}
              className={styles.button({
                active: selected === value,
              })}
              // biome-ignore lint/security/noDangerouslySetInnerHtml: Safe content
              dangerouslySetInnerHTML={{ __html: label }}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

export function OptionsCondensedCheckout({ options, onSelect, selected }: OptionsProps) {
  const styles = condensedCheckoutOptionStyle()

  return (
    <div className={styles.root()}>
      <ul className={styles.list()}>
        {options.map(({ label, value, className }) => (
          <li key={value} className={styles.item({ className })}>
            <button
              type="button"
              onClick={() => onSelect(value)}
              className={styles.button({
                active: selected === value,
              })}
              // biome-ignore lint/security/noDangerouslySetInnerHtml: Safe content
              dangerouslySetInnerHTML={{ __html: label }}
            />
          </li>
        ))}
      </ul>
    </div>
  )
}

interface OptionsTooltipProps {
  options: Array<
    Option & {
      tooltipMessage: string
    }
  >
  onSelect: (value: string) => void
  selected: string
}

export function OptionsCondensedTooltip({ options, onSelect, selected }: OptionsTooltipProps) {
  const styles = condensedOptionStyle()

  return (
    <div className={styles.root()}>
      <ul className={styles.list()}>
        {options.map(({ label, value, className, tooltipMessage }) => (
          <Tooltip key={value} message={tooltipMessage} delayDuration={300}>
            <li className={styles.item({ className })}>
              <button
                type="button"
                onClick={() => onSelect(value)}
                className={styles.button({
                  active: selected === value,
                })}
                // biome-ignore lint/security/noDangerouslySetInnerHtml: Safe content
                dangerouslySetInnerHTML={{ __html: label }}
              />
            </li>
          </Tooltip>
        ))}
      </ul>
    </div>
  )
}

const emptyStringToUndefinedOrValue = (value: number | undefined) =>
  typeof value === 'string' && value === '' ? undefined : value

interface SliderProps {
  min: number | undefined
  max: number | undefined
  step: number | undefined
  value: string | number
  units: Array<string>
  onChange: (value: string, unit: string) => void
}

export function HorizontalSlider({
  max,
  min,
  onChange,
  step,
  units,
  value: rawValue,
  defaultUnit,
}: SliderProps & { defaultUnit: string | undefined }) {
  const separate = (min || 0) < 0

  const parsedValue = (() => {
    if (typeof rawValue === 'number') return rawValue

    const currentUnit = units.find((unit) => rawValue.endsWith(unit))

    if (currentUnit) {
      return rawValue.replace(currentUnit, '')
    }

    return rawValue
  })()

  const unitsIsEmpty = units.length === 0
  const isAutoValue = parsedValue === 'auto'
  const _units = useMemo(() => {
    if (unitsIsEmpty) return ['']

    return isAutoValue ? ['-', ...units] : units
  }, [isAutoValue, units, unitsIsEmpty])

  const [selectedUnit, setSelectedUnit] = useState(defaultUnit || (_units[0] as string))

  const _max = emptyStringToUndefinedOrValue(max)
  const _min = emptyStringToUndefinedOrValue(min)

  function handleChange(newValue: string | number) {
    onChange(`${newValue}`.trim(), unitsIsEmpty || isAutoValue ? '' : selectedUnit)
  }

  useEffect(() => {
    setSelectedUnit(isAutoValue ? '-' : defaultUnit || (_units[0] as string))
  }, [isAutoValue, defaultUnit, _units])

  const numberValue = Number.isNaN(+parsedValue) ? 0 : +parsedValue

  return (
    <div className="flex w-full items-center gap-5">
      {separate ? (
        <EditorHorizontalSeparateSlider
          min={_min}
          max={_max}
          step={step}
          value={numberValue}
          onChange={handleChange}
        />
      ) : (
        <EditorHorizontalSlider
          min={_min}
          max={_max}
          step={step}
          value={numberValue}
          onChange={handleChange}
        />
      )}

      <EditorNumericInput
        value={parsedValue === 'auto' ? '' : parsedValue}
        onChange={handleChange}
        onUnitChange={(newUnit) => {
          setSelectedUnit(newUnit)
          onChange(`${numberValue}`, newUnit)
        }}
        selectedUnit={selectedUnit}
        className="w-[68px] text-center"
        units={_units || ['-']}
        placeholder={parsedValue.toString()}
      />
    </div>
  )
}

interface CheckboxProps {
  id: string
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}

export function Checkbox({ id, label, checked, onChange }: CheckboxProps) {
  return (
    <div className="flex items-center gap-2">
      <PrimitiveCheckbox.Root
        id={id}
        className='flex h-[15px] w-[15px] appearance-none items-center justify-center rounded-[4px] border border-primary-600 bg-transparent data-[state="checked"]:bg-primary-600'
        checked={checked}
        onCheckedChange={onChange}
      >
        <PrimitiveCheckbox.Indicator>
          <Check />
        </PrimitiveCheckbox.Indicator>
      </PrimitiveCheckbox.Root>

      <label htmlFor={id} className="block font-semibold text-gray-500 text-xs">
        {label}
      </label>
    </div>
  )
}

interface UrlInputProps {
  value: string | undefined
  onChange: (value: string) => void
  disabled?: boolean
}

function clearHttps(string: string) {
  return string.replace(/^https?:\/\//, '')
}

export function UrlInput({ value: originalValue = '', onChange, disabled }: UrlInputProps) {
  const value = originalValue.replace(/'/g, '')
  const [inputValue, setInputValue] = useState(value)

  const debouncedValue = useDebounce(inputValue, 500)

  useEffect(() => {
    if (disabled) return
    const cleanedValue = clearHttps(inputValue)

    setInputValue(cleanedValue)
    onChange(cleanedValue ? `https://${cleanedValue}` : '')
  }, [debouncedValue])

  useEffect(() => {
    if (disabled) return
    setInputValue(clearHttps(value))
  }, [value])

  return (
    <div className="flex">
      <p className="flex items-center justify-center rounded-l-2xl border border-gray-200 bg-gray-100 px-2 font-semibold text-gray-500 text-xs">
        https://
      </p>
      <Input
        className="rounded-none rounded-r-2xl border-gray-200 border-l-0"
        value={inputValue}
        onChange={(event) => setInputValue(event.target.value)}
      />
    </div>
  )
}

interface NumberSelectorProps {
  min: number | undefined
  max: number | undefined
  value: number
  onChange: (value: string) => void
}

export function NumberSelector({ max, min, onChange, value }: NumberSelectorProps) {
  const _max = emptyStringToUndefinedOrValue(max)
  const _min = emptyStringToUndefinedOrValue(min)

  const isMax = Number(value) === _max
  const isMin = Number(value) === _min

  function handleChange(newValue: number) {
    if (_max && _min && newValue <= _max && newValue >= _min) {
      onChange(`${newValue}`)
    }
  }

  return (
    <div className="flex w-full items-center rounded-lg border border-[#E8EBF1]">
      <button
        type="button"
        className={cn(
          'flex h-[40px] w-[57px] items-center justify-center rounded-l-lg bg-[#F0F2F8] [&_svg]:stroke-[#494B4F]',
          {
            '[&_svg]:stroke-[#D7DDE6]': isMin,
          },
        )}
        onClick={() => {
          handleChange(Number(value) - 1)
        }}
        disabled={isMin}
      >
        <svg
          width="17"
          height="16"
          viewBox="0 0 17 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M3.83301 8H13.1663"
            stroke="stroke"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      <div className="flex h-[40px] w-full items-center justify-center bg-white font-semibold text-[#7A8696] text-xs">
        {value}
      </div>

      <button
        type="button"
        className={cn(
          'flex h-[40px] w-[57px] items-center justify-center rounded-r-lg bg-[#F0F2F8] [&_svg]:stroke-[#494B4F]',
          {
            '[&_svg]:stroke-[#D7DDE6]': isMax,
          },
        )}
        onClick={() => {
          handleChange(Number(value) + 1)
        }}
        disabled={isMax}
      >
        <svg
          width="17"
          height="16"
          viewBox="0 0 17 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M8.49967 3.33203V12.6654M3.83301 7.9987H13.1663"
            stroke="stroke"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  )
}

export interface ColorOption extends Option {
  color: string
}

interface SelectColorProps {
  options: Array<ColorOption>
  value?: string
  onValueChange?: (value: string) => void
}

export function SelectColor({ options, onValueChange, value }: SelectColorProps) {
  const selectStore = Ariakit.useSelectStore({
    value: value,
    setValue: onValueChange,
  })

  const selectedValue = selectStore.useState('value')
  const selectedItem = options.find((option) => option.value === selectedValue)

  return (
    <Ariakit.SelectProvider store={selectStore}>
      <SelectButton>{selectedItem?.label}</SelectButton>

      <SelectContentBox className="flex flex-col gap-4 p-4">
        {options.map(({ label, value: itemValue, className, color }) => (
          <Ariakit.SelectItem
            key={itemValue}
            value={itemValue}
            className={cn(
              'cursor-pointer rounded-2xl border border-gray-200 px-4 py-3 font-semibold text-xs transition-colors duration-300 aria-[selected="true"]:border-primary-600',
              className,
            )}
            style={{ backgroundColor: color }}
          >
            {label}
          </Ariakit.SelectItem>
        ))}
      </SelectContentBox>
    </Ariakit.SelectProvider>
  )
}

const positions = [
  'left-top',
  'center-top',
  'right-top',
  'left-center',
  'center',
  'right-center',
  'left-bottom',
  'center-bottom',
  'right-bottom',
]

interface PositionProps {
  value: string
  onChange: (string: string) => void
}

export function Position({ onChange, value }: PositionProps) {
  return (
    <div className="grid w-full grid-cols-3 items-center justify-center gap-x-20 gap-y-4 rounded-lg border border-gray-200 bg-white px-10 py-5">
      {positions.map((position) => {
        const parsedPosition = position.replace('-', ' ')
        const isActive = parsedPosition === value

        if (isActive)
          return (
            <svg
              key={position}
              width="25"
              height="20"
              viewBox="0 0 25 20"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect x="4.5" width="16" height="4" rx="0.5" fill="#A4BDFF" />
              <rect x="0.5" y="8" width="24" height="4" rx="0.5" fill="#A4BDFF" />
              <rect x="7.5" y="16" width="10" height="4" rx="0.5" fill="#A4BDFF" />
            </svg>
          )

        return (
          <button
            type="button"
            key={position}
            aria-selected={isActive}
            onClick={() => onChange(parsedPosition)}
            className="flex h-6 w-6 items-center justify-center"
          >
            <div className="h-2 w-2 rounded-full bg-gray-600" />
          </button>
        )
      })}
    </div>
  )
}
