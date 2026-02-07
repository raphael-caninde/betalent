import { Select, SelectItem, SelectPopover, SelectProvider, useSelectStore } from '@ariakit/react'
import React, { useEffect, useState } from 'react'
import { cn } from '@/shared/lib/classnames'

export const EditorNumericInput = React.forwardRef<
  HTMLInputElement,
  {
    className?: string
    value: number | string
    onChange: (value: string, unit: string) => void
    selectedUnit: string
    onUnitChange: (unit: string) => void
    units: Array<string>
    placeholder?: string
  }
>(({ className, units, onChange, onUnitChange, selectedUnit, value, ...props }, ref) => {
  const selectStore = useSelectStore({
    value: selectedUnit,
    setValue(newValue) {
      onUnitChange(newValue)
    },
  })

  const [inputValue, setInputValue] = useState(value)

  useEffect(() => {
    setInputValue(value)
  }, [value])

  return (
    <div className="flex">
      <input
        ref={ref}
        className={cn(
          'rounded-l-lg border-gray-200 border-t border-b border-l text-center font-semibold text-gray-500 text-xs focus:outline-none',
          className,
        )}
        value={inputValue}
        onChange={(e) => {
          const newValue = e.target.value
          onChange(newValue, selectedUnit)
          setInputValue(newValue)
        }}
        {...props}
      />

      <SelectProvider store={selectStore}>
        <Select
          className={cn(
            'w-[47px] rounded-r-lg border border-gray-200 bg-gray-100 px-0 py-3 font-semibold text-gray-900 text-xs disabled:border-gray-300 disabled:text-gray-400',
          )}
        >
          {selectedUnit}
        </Select>

        <SelectPopover
          className="z-[11] w-full rounded-md border bg-white p-1 shadow-md"
          sameWidth
          gutter={3}
        >
          {units.map((unit) => (
            <SelectItem
              key={unit}
              value={unit}
              className={cn(
                'cursor-pointer rounded-sm p-2 text-center text-xs transition-colors hover:bg-gray-100 aria-[selected="true"]:bg-gray-100',
              )}
            >
              {unit}
            </SelectItem>
          ))}
        </SelectPopover>
      </SelectProvider>
    </div>
  )
})

EditorNumericInput.displayName = 'EditorNumericInput'
