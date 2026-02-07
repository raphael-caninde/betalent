'use client'

import { cn } from '@/utils/classnames'
import * as ReactSlider from '@radix-ui/react-slider'
import { forwardRef } from 'react'

export const SliderRoot = forwardRef(
  ({ className, ...props }, ref) => (
    <ReactSlider.Root
      ref={ref}
      className={cn(
        'relative flex h-5 w-20 touch-none select-none items-center',
        className
      )}
      {...props}
    />
  )
)

SliderRoot.displayName = 'SliderRoot'

export const SliderTrack = forwardRef(({ className, ...props }, ref) => (
  <ReactSlider.Track
    ref={ref}
    className={cn('relative h-2 flex-grow rounded-full bg-gray-300', className)}
    {...props}
  />
))

SliderTrack.displayName = 'SliderTrack'

export const SliderRange = forwardRef(({ className, ...props }, ref) => (
  <ReactSlider.Range
    ref={ref}
    className={cn('absolute h-full rounded-full bg-primary-700', className)}
    {...props}
  />
))

SliderRange.displayName = 'SliderRange'

export const SliderThumb = forwardRef(({ className, ...props }, ref) => (
  <ReactSlider.Thumb
    ref={ref}
    className={cn(
      'relative block h-5 w-5 rounded-full bg-primary-600',
      className
    )}
    {...props}
  >
    <div className='absolute left-[6px] top-[6px] h-2 w-2 rounded-full bg-white' />
  </ReactSlider.Thumb>
))

SliderThumb.displayName = 'SliderThumb'

export const SliderCustom = forwardRef((props, ref) => (
  <SliderRoot ref={ref} {...props}>
    <SliderTrack>
      <SliderRange />
    </SliderTrack>
    <SliderThumb />
  </SliderRoot>
))

SliderCustom.displayName = 'Slider'
