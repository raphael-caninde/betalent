import * as ReactSlider from '@radix-ui/react-slider'
import type { ComponentPropsWithoutRef } from 'react'
import { forwardRef } from 'react'
import { cn } from '@/shared/lib/classnames'

export const SliderRoot = forwardRef<HTMLSpanElement, ReactSlider.SliderProps>(
  ({ className, ...props }, ref) => (
    <ReactSlider.Root
      ref={ref}
      className={cn('relative flex h-5 w-20 touch-none select-none items-center', className)}
      {...props}
    />
  ),
)

SliderRoot.displayName = 'SliderRoot'

export const SliderTrack = forwardRef<HTMLSpanElement, ReactSlider.SliderTrackProps>(
  ({ className, ...props }, ref) => (
    <ReactSlider.Track
      ref={ref}
      className={cn('relative h-2 flex-grow rounded-full bg-gray-300', className)}
      {...props}
    />
  ),
)

SliderTrack.displayName = 'SliderTrack'

export const SliderRange = forwardRef<HTMLSpanElement, ReactSlider.SliderRangeProps>(
  ({ className, ...props }, ref) => (
    <ReactSlider.Range
      ref={ref}
      className={cn('absolute h-full rounded-full bg-[#95FF00]', className)}
      {...props}
    />
  ),
)

SliderRange.displayName = 'SliderRange'

export const SliderThumb = forwardRef<HTMLSpanElement, ReactSlider.SliderThumbProps>(
  ({ className, ...props }, ref) => (
    <ReactSlider.Thumb
      ref={ref}
      className={cn('relative block h-5 w-5 rounded-full bg-[#95FF00]', className)}
      {...props}
    >
      <div className="absolute top-[6px] left-[6px] h-2 w-2 rounded-full bg-white" />
    </ReactSlider.Thumb>
  ),
)

SliderThumb.displayName = 'SliderThumb'

export const Slider = forwardRef<HTMLSpanElement, ComponentPropsWithoutRef<typeof SliderRoot>>(
  (props, ref) => (
    <SliderRoot ref={ref} {...props}>
      <SliderTrack>
        <SliderRange />
      </SliderTrack>
      <SliderThumb />
    </SliderRoot>
  ),
)

Slider.displayName = 'Slider'
