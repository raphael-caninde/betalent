'use client'

import * as SliderPrimitive from '@radix-ui/react-slider'

import { cn } from '@/utils/classnames'

export default function Slider ({
  className,
  classNameTrack,
  classNameThumb,
  classNameValue,
  maxValue,
  initialStep,
  defaultValue = [1],
  handleValueChange,
  value,
  ...props
}) {
  return (
    <SliderPrimitive.Root
      className={cn('relative flex items-center select-none touch-none w-[539px] ml-1 h-4', className)}
      defaultValue={defaultValue}
      max={maxValue}
      step={initialStep}
      onValueChange={handleValueChange}
      {...props}
    >
      <SliderPrimitive.Track className={cn('bg-details-line2 relative grow rounded-full h-4', classNameTrack)}>
        <SliderPrimitive.Range className='absolute bg-details-line2 rounded-full h-full' />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        className={cn('w-14 h-14 bg-primary-ultra rounded-full flex justify-center items-center', classNameThumb)}
        aria-label='Volume'
      >
        <div className={cn('text-white text-sm font-semibold flex gap-2 min-w-max', classNameValue)}>
          {value}
        </div>
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  )
}
