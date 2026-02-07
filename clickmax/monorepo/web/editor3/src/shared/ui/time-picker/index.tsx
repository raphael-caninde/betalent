import { useEffect, useRef, useState } from 'react'
import { cn } from '@/shared/lib/classnames'
import { ChevronDown, Clock } from '../icons'
import { Input } from '../input'

interface NavigationButtonProps {
  disabled?: boolean
  handleClick: () => void
  direction: 'up' | 'down'
}

export const NavigationButton = ({ handleClick, disabled, direction }: NavigationButtonProps) => {
  return (
    <button
      type="button"
      className={cn('flex items-center p-2', {
        'disabled:stroke-cyan-400': disabled,
      })}
      onClick={() => {
        handleClick()
      }}
      disabled={disabled}
    >
      <ChevronDown
        className={cn('h-6 w-6 stroke-gray-900', {
          'stroke-[#CCCCCC]': disabled,
          'rotate-180': direction === 'up',
        })}
      />
    </button>
  )
}

interface ButtonTimeProps {
  i: number
  currentTime: number
  handleTimeSelect: () => void
}

const ButtonTime = ({ i, currentTime, handleTimeSelect }: ButtonTimeProps) => {
  return (
    <button
      key={i}
      type="button"
      onClick={() => handleTimeSelect()}
      className={`mb-1 w-full rounded-lg border border-gray-200 px-2 py-3 text-center font-manrope text-[#7A8696] text-base hover:bg-blue-100 ${
        currentTime === i ? 'bg-[#3510CA] text-white' : ''
      }`}
    >
      {i.toString().padStart(2, '0')}
    </button>
  )
}

interface TimePickerProps {
  value?: string
  onChange?: (value: string) => void
}

export const TimePicker = ({ value = '00:00:00', onChange }: TimePickerProps) => {
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState(value)
  const inputRef = useRef<HTMLInputElement>(null)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const hoursRef = useRef<HTMLDivElement>(null)
  const minutesRef = useRef<HTMLDivElement>(null)
  const secondsRef = useRef<HTMLDivElement>(null)

  const formatTime = (hours: number, minutes: number, seconds: number): string => {
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }

  const parseTime = (timeString: string) => {
    if (!timeString) return { hours: 0, minutes: 0, seconds: 0 }
    const parts = timeString.split(':')
    return {
      hours: parseInt(parts[0]!, 10) || 0,
      minutes: parseInt(parts[1]!, 10) || 0,
      seconds: parseInt(parts[2]!, 10) || 0,
    }
  }

  const applyMask = (value: string): string => {
    const numbers = value.replace(/\D/g, '')

    if (numbers.length >= 6) {
      return `${numbers.slice(0, 2)}:${numbers.slice(2, 4)}:${numbers.slice(4, 6)}`
    } else if (numbers.length >= 4) {
      return `${numbers.slice(0, 2)}:${numbers.slice(2, 4)}:${numbers.slice(4)}`
    } else if (numbers.length >= 2) {
      return `${numbers.slice(0, 2)}:${numbers.slice(2)}`
    }
    return numbers
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const maskedValue = applyMask(e.target.value)
    setInputValue(maskedValue)

    if (maskedValue.length === 8) {
      onChange?.(maskedValue)
    }
  }

  const handleTimeSelect = (hours: number, minutes: number, seconds: number) => {
    const newTime = formatTime(hours, minutes, seconds)
    setInputValue(newTime)
    onChange?.(newTime)

    scrollToValue(hours, minutes, seconds)
  }

  const currentTime = parseTime(inputValue)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const scrollToValue = (hours: number, minutes: number, seconds: number) => {
    const buttonHeight = 54.67
    const containerHeight = 160
    const offset = containerHeight / 2 - buttonHeight / 2

    if (hoursRef.current) {
      hoursRef.current.scrollTop = hours * buttonHeight - offset
    }
    if (minutesRef.current) {
      minutesRef.current.scrollTop = minutes * buttonHeight - offset
    }
    if (secondsRef.current) {
      secondsRef.current.scrollTop = seconds * buttonHeight - offset
    }
  }

  const scrollToCurrentValue = () => {
    scrollToValue(currentTime.hours, currentTime.minutes, currentTime.seconds)
  }

  useEffect(() => {
    if (isOpen) {
      setTimeout(scrollToCurrentValue, 50)
    }
  }, [isOpen])

  return (
    <div className="relative" ref={dropdownRef}>
      <div className="flex">
        <Input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="00:00:00"
          maxLength={8}
          className="font-mono"
        />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="absolute right-0 ml-3 rounded-md px-4 py-2"
        >
          <Clock className="h-6 w-6 text-[#323232]" />
        </button>
      </div>

      {isOpen && (
        <div className="absolute z-[1000] mt-1 rounded-2xl bg-white shadow-2xl">
          <div className="flex p-1">
            <div className="flex flex-col">
              <label className="mb-2 border-[#F0F2F8] border-b p-2 text-center font-bold font-manrope text-gray-400 text-xs">
                Horas
              </label>

              <div className="flex flex-col items-center">
                <NavigationButton
                  direction="up"
                  handleClick={() => {
                    handleTimeSelect(
                      currentTime.hours - 1,
                      currentTime.minutes,
                      currentTime.seconds,
                    )
                  }}
                  disabled={currentTime.hours <= 0}
                />
                <div
                  ref={hoursRef}
                  className="h-40 max-w-[93px] overflow-hidden overflow-y-auto rounded border border-none p-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {Array.from({ length: 24 }, (_, i) => (
                    <ButtonTime
                      key={i}
                      i={i}
                      currentTime={currentTime.hours}
                      handleTimeSelect={() => {
                        handleTimeSelect(i, currentTime.minutes, currentTime.seconds)
                      }}
                    />
                  ))}
                </div>
                <NavigationButton
                  direction="down"
                  handleClick={() => {
                    handleTimeSelect(
                      currentTime.hours + 1,
                      currentTime.minutes,
                      currentTime.seconds,
                    )
                  }}
                  disabled={currentTime.hours >= 23}
                />
              </div>
            </div>

            <div className="flex flex-col">
              <label className="mb-2 border-[#F0F2F8] border-b p-2 text-center font-bold font-manrope text-gray-400 text-xs">
                Minutos
              </label>
              <div className="flex flex-col items-center">
                <NavigationButton
                  direction="up"
                  handleClick={() => {
                    handleTimeSelect(
                      currentTime.hours,
                      currentTime.minutes - 1,
                      currentTime.seconds,
                    )
                  }}
                  disabled={currentTime.minutes <= 0}
                />
                <div
                  ref={minutesRef}
                  className="h-40 max-w-[93px] overflow-hidden overflow-y-auto rounded border border-none p-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {Array.from({ length: 60 }, (_, i) => (
                    <ButtonTime
                      key={i}
                      i={i}
                      currentTime={currentTime.minutes}
                      handleTimeSelect={() => {
                        handleTimeSelect(currentTime.hours, i, currentTime.seconds)
                      }}
                    />
                  ))}
                </div>
                <NavigationButton
                  direction="down"
                  handleClick={() => {
                    handleTimeSelect(
                      currentTime.hours,
                      currentTime.minutes + 1,
                      currentTime.seconds,
                    )
                  }}
                  disabled={currentTime.minutes >= 59}
                />
              </div>
            </div>

            <div className="flex flex-col">
              <label className="mb-2 border-[#F0F2F8] border-b p-2 text-center font-bold font-manrope text-gray-400 text-xs">
                Segundos
              </label>
              <div className="flex flex-col items-center">
                <NavigationButton
                  direction="up"
                  handleClick={() => {
                    handleTimeSelect(
                      currentTime.hours,
                      currentTime.minutes,
                      currentTime.seconds - 1,
                    )
                  }}
                  disabled={currentTime.seconds <= 0}
                />
                <div
                  ref={secondsRef}
                  className="h-40 max-w-[93px] overflow-hidden overflow-y-auto rounded border border-none p-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                >
                  {Array.from({ length: 60 }, (_, i) => (
                    <ButtonTime
                      key={i}
                      i={i}
                      currentTime={currentTime.seconds}
                      handleTimeSelect={() => {
                        handleTimeSelect(currentTime.hours, currentTime.minutes, i)
                      }}
                    />
                  ))}
                </div>
                <NavigationButton
                  direction="down"
                  handleClick={() => {
                    handleTimeSelect(
                      currentTime.hours,
                      currentTime.minutes,
                      currentTime.seconds + 1,
                    )
                  }}
                  disabled={currentTime.seconds >= 59}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
