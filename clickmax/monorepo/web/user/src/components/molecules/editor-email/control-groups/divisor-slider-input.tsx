import type { ComponentProps } from 'react'
import { forwardRef, useEffect, useState } from 'react'
import { DrawerInput } from '@/components/atoms/drawer-input'
import { Slider } from '@/components/atoms/slider-custom'
import { cn } from '@/shared/lib/classnames'
import { clamp } from '@/utils/math-helpers'

interface SliderInputProps
  extends Omit<ComponentProps<typeof DrawerInput>, 'value' | 'onChange' | 'min' | 'max'> {
  value: string
  onChange: (value: string) => void
  min: number
  max: number
}

const SliderInput = forwardRef<HTMLInputElement, SliderInputProps>(
  ({ value, onChange, onBlur, onKeyDown, min, max, ...props }, ref) => {
    const [internalValue, setInternalValue] = useState(value)

    useEffect(() => setInternalValue(value), [value])

    function isValid() {
      const numValue = Number.parseInt(internalValue, 10)

      return Number.isFinite(numValue) && numValue >= min && numValue <= max
    }

    function getValue() {
      const numValue = Number.parseInt(internalValue, 10)

      return `${clamp(numValue, min, max)}px`
    }

    return (
      <DrawerInput
        ref={ref}
        value={internalValue}
        onChange={(e) => setInternalValue(e.target.value)}
        onBlur={(e) => {
          if (isValid()) onChange(getValue())
          else setInternalValue(value)

          onBlur?.(e)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && Number.isFinite(Number.parseInt(internalValue, 10)))
            onChange(getValue())

          onKeyDown?.(e)
        }}
        {...props}
      />
    )
  },
)

SliderInput.displayName = 'SliderInput'

interface DivisorSliderInputProps {
  value: string
  onChange: (value: string) => void
  className?: string
}

export function DivisorSliderInput({ onChange, value, className }: DivisorSliderInputProps) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Slider
        value={[Number.parseInt(value, 10)]}
        onValueChange={(values) => onChange(`${values[0]}px`)}
        min={0}
        max={100}
        step={1}
      />

      <SliderInput
        value={value}
        onChange={onChange}
        min={0}
        max={100}
        size="small"
        className="text-center"
      />
    </div>
  )
}
