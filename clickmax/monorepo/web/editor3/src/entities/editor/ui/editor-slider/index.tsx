import ReactSlider from 'react-slider'
import { cn } from '@/shared/lib/classnames'

interface EditorSlider {
  min?: number
  max?: number
  value: number
  step?: number
  onChange: (value: number, index: number) => void
}

export function EditorHorizontalSlider({
  onChange,
  value,
  max = 100,
  min = 0,
  step = 1,
}: EditorSlider) {
  return (
    <ReactSlider
      className="elative flex h-5 w-full touch-none select-none items-center"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={onChange}
      trackClassName="cm-editor-horizontal-slider-track"
      renderThumb={(props) => {
        return (
          <span
            {...props}
            className="relative min-h-[20px] min-w-[20px] cursor-grab rounded-full bg-primary-600"
            role="slider"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-orientation="horizontal"
            aria-valuenow={value}
          >
            <span className="-translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-1/2 h-2 w-2 rounded-full bg-white" />
          </span>
        )
      }}
    />
  )
}

function getPercentage(value: number, toCompare: number) {
  return (Math.abs(value) / Math.abs(toCompare)) * 100
}

interface SeparateSliderProps {
  min?: number
  max?: number
  value: number
  step?: number
  onChange: (value: number, index: number) => void
}

export function EditorHorizontalSeparateSlider({
  max = 100,
  min = -100,
  step = 1,
  value,
  onChange,
}: SeparateSliderProps) {
  return (
    <ReactSlider
      className="relative flex h-5 w-full touch-none select-none items-center"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={onChange}
      renderTrack={(_, state) => {
        const classes = state.index === 0 ? 'right-0 rounded-l-lg' : 'left-0 rounded-r-lg'

        const currentValue = state.value
        let width = 0

        if (state.index === 0 && currentValue < 0) {
          width = getPercentage(currentValue, min)
        }

        if (state.index !== 0 && currentValue > 0) {
          width = getPercentage(currentValue, max)
        }

        return (
          <span
            key={`slider-${state.index}`}
            className={cn('relative h-2 w-full bg-gray-300', classes)}
          >
            <span
              data-index={state.index}
              className={cn('absolute h-full bg-primary-600', classes)}
              style={{ width: `${width}%` }}
            />
          </span>
        )
      }}
      renderThumb={(props) => {
        return (
          <span
            {...props}
            className="relative min-h-[20px] min-w-[20px] cursor-grab rounded-full bg-primary-600"
            role="slider"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-orientation="horizontal"
            aria-valuenow={value}
          >
            <span className="-translate-x-1/2 -translate-y-1/2 absolute top-1/2 left-1/2 h-2 w-2 rounded-full bg-white" />
          </span>
        )
      }}
    />
  )
}
