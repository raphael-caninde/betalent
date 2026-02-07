'use client'

import { DrawerInput, SliderCustom } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { forwardRef, useEffect, useState } from 'react'

function clamp (value, min, max) {
  return Math.min(Math.max(value, min), max)
}

const SliderInput = forwardRef(
  ({ value, onChange, onBlur, onKeyDown, min, max, ...props }, ref) => {
    const [internalValue, setInternalValue] = useState(value)

    useEffect(() => setInternalValue(value), [value])

    function isValid () {
      const numValue = parseInt(internalValue)

      return isFinite(numValue) && numValue >= min && numValue <= max
    }

    function getValue () {
      const numValue = parseInt(internalValue)

      return clamp(numValue, min, max) + 'px'
    }
    return (
      <DrawerInput
        ref={ref}
        value={internalValue}
        onChange={e => setInternalValue(e.target.value)}
        onBlur={(e) => {
          if (isValid()) onChange(getValue())
          else setInternalValue(value)

          onBlur?.(e)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && isFinite(parseInt(internalValue))) {
            onChange(getValue())
          }

          onKeyDown?.(e)
        }}
        {...props}
      />
    )
  }
)

SliderInput.displayName = 'SliderInput'

export function DivisorSliderInput ({
  onChange,
  value,
  className,
}) {
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <SliderCustom
        value={[parseInt(value)]}
        onValueChange={values => onChange(values[0] + 'px')}
        min={0}
        max={100}
        step={1}
        thumbSize='5'
        width='100'
      />

      <SliderInput
        value={value}
        onChange={onChange}
        min={0}
        max={100}
        size='small'
        className='text-center'
      />
    </div>
  )
}
