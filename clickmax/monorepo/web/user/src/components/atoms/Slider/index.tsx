import * as SliderPrimitive from '@radix-ui/react-slider'
import { cn } from '@/shared/lib/classnames'

interface Props extends SliderPrimitive.SliderProps {
  className?: string
  classNameTrack?: string
  classNameThumb?: string
  classNameValue?: string
  maxValue?: number
  initialStep?: number
  defaultValue?: number[]
  handleValueChange?: (value: number[]) => void
  value?: number[]
}

export default function Slider({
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
}: Props) {
  return (
    <SliderPrimitive.Root
      className={cn(
        'relative ml-1 flex h-4 w-[539px] touch-none select-none items-center',
        className,
      )}
      defaultValue={defaultValue}
      max={maxValue}
      step={initialStep}
      onValueChange={handleValueChange}
      {...props}
    >
      <SliderPrimitive.Track
        className={cn('relative h-4 grow rounded-full bg-details-line2', classNameTrack)}
      >
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-details-line2" />
      </SliderPrimitive.Track>
      <SliderPrimitive.Thumb
        className={cn(
          'flex h-14 w-14 cursor-pointer items-center justify-center rounded-full bg-[#95FF00]',
          classNameThumb,
        )}
        aria-label="Volume"
      >
        <div
          className={cn(
            'flex min-w-max gap-2 font-semibold text-[#1F2123] text-sm',
            classNameValue,
          )}
        >
          {value}
        </div>
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  )
}
