import * as SliderPrimitive from '@radix-ui/react-slider'
import { cn } from '@/shared/lib/classnames'

type SliderProps = {
  maxValue: number
  initialStep: number
  defaultValue: number[]
  handleValueChange: (value: number[]) => void
  value: number[]
  className?: string
  classNameTrack?: string
  classNameThumb?: string
  classNameValue?: string
  disabled?: boolean
}

export default function Slider({
  maxValue,
  initialStep,
  defaultValue = [1, maxValue],
  handleValueChange,
  value,
  className,
  classNameTrack,
  classNameThumb,
  classNameValue,
  disabled,
  ...props
}: SliderProps) {
  return (
    <SliderPrimitive.Root
      className={cn(
        'relative ml-1 flex h-4 touch-none select-none items-center',
        disabled ? 'opacity-20' : '',
        className,
      )}
      value={value}
      defaultValue={defaultValue}
      max={maxValue}
      step={initialStep}
      onValueChange={handleValueChange}
      disabled={disabled}
      {...props}
    >
      <SliderPrimitive.Track
        className={cn('relative h-4 grow rounded-full bg-stone-200', classNameTrack)}
      >
        <SliderPrimitive.Range className="absolute h-full rounded-full bg-primary-700" />
      </SliderPrimitive.Track>

      <SliderPrimitive.Thumb
        className={cn(
          'relative flex h-9 w-9 items-center justify-center rounded-full border-4 border-primary-700 bg-white',
          classNameThumb,
        )}
        aria-label="minimum value"
      >
        <div
          className={cn(
            'absolute top-full mt-[10px] flex min-w-max gap-2 font-semibold text-black-base text-sm',
            classNameValue,
          )}
        >
          {value[0]}
        </div>
      </SliderPrimitive.Thumb>

      <SliderPrimitive.Thumb
        className={cn(
          'relative flex h-9 w-9 items-center justify-center rounded-full border-4 border-primary-700 bg-white',
          classNameThumb,
        )}
        aria-label="maximum value"
      >
        <div
          className={cn(
            'absolute top-full mt-[10px] flex min-w-max gap-2 font-semibold text-black-base text-sm',
            classNameValue,
          )}
        >
          {value[1]}
        </div>
      </SliderPrimitive.Thumb>
    </SliderPrimitive.Root>
  )
}
