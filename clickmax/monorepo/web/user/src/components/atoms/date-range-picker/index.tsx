import { Button } from '@clickmax/ui'
import {
  Children,
  type CSSProperties,
  cloneElement,
  type ReactElement,
  useEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { DateRangePickerContext } from './context'
import { RenderCalendar } from './render-calendar'

interface CalendarPosition {
  top: number
  left: number
}

export interface DateRange {
  startDate: Date | null
  endDate: Date | null
}

export interface DateRangePickerProps {
  children: ReactElement
  onDateChange?: (dateRange: DateRange) => void
  value?: DateRange
  portalTarget?: Element | null
  minDate?: Date
  maxDate?: Date
  disabled?: boolean
}

export function DateRangePicker({
  children,
  onDateChange,
  value,
  portalTarget,
  minDate,
  maxDate,
  disabled = false,
}: DateRangePickerProps) {
  const { t: translations } = useTranslation()
  const t = translations('Components.DateRangePicker', { returnObjects: true })

  const [tempStartDate, setTempStartDate] = useState<DateRange['startDate']>(
    value?.startDate ?? null,
  )
  const [tempEndDate, setTempEndDate] = useState<DateRange['endDate']>(value?.endDate ?? null)
  const [hoveredDate, setHoveredDate] = useState<Date | null>(null)
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date())
  const [nextMonth, setNextMonth] = useState<Date>(new Date())
  const [isOpen, setIsOpen] = useState<boolean>(false)
  const [calendarPosition, setCalendarPosition] = useState<CalendarPosition>({ top: 0, left: 0 })

  const calendarRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLElement>(null)

  // Calcula a posição do calendário baseado no elemento trigger
  const updateCalendarPosition = (): void => {
    if (triggerRef.current && calendarRef.current) {
      requestAnimationFrame(() => {
        if (!triggerRef.current || !calendarRef.current) return

        const triggerRect = triggerRef.current.getBoundingClientRect()
        const calendarRect = calendarRef.current.getBoundingClientRect()
        const scrollY = window.scrollY || window.pageYOffset
        const scrollX = window.scrollX || window.pageXOffset

        let left = triggerRect.left + scrollX
        let top = triggerRect.bottom + scrollY + 8

        const viewportWidth = window.innerWidth
        const viewportHeight = window.innerHeight
        const padding = 16

        if (left + calendarRect.width > viewportWidth - padding) {
          left = triggerRect.right + scrollX - calendarRect.width
        }

        if (left < padding) {
          left = padding
        }

        if (top + calendarRect.height > viewportHeight + scrollY - padding) {
          top = triggerRect.top + scrollY - calendarRect.height - 8
        }

        if (top < scrollY + padding) {
          top = scrollY + padding
        }

        setCalendarPosition({ top, left })
      })
    }
  }

  // Atualiza a posição quando o calendário abre
  useEffect(() => {
    if (isOpen) {
      updateCalendarPosition()

      // Adiciona listener para redimensionamento e scroll
      window.addEventListener('resize', updateCalendarPosition)
      window.addEventListener('scroll', updateCalendarPosition, true)

      return () => {
        window.removeEventListener('resize', updateCalendarPosition)
        window.removeEventListener('scroll', updateCalendarPosition, true)
      }
    }

    return () => {
      window.removeEventListener('resize', updateCalendarPosition)
      window.removeEventListener('scroll', updateCalendarPosition, true)
    }
  }, [isOpen])

  useEffect(() => {
    const next = new Date(currentMonth)
    next.setMonth(next.getMonth() + 1)
    setNextMonth(next)
  }, [currentMonth])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      const target = event.target as Node
      if (
        calendarRef.current &&
        !calendarRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  const getDaysInMonth = (date: Date): (Date | null)[] => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay() === 0 ? 6 : firstDay.getDay() - 1

    const days: (Date | null)[] = []

    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }

    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }

    return days
  }

  const isDateDisabled = (date: Date): boolean => {
    if (!date) return false
    if (minDate && date < minDate) return true
    if (maxDate && date > maxDate) return true
    return false
  }

  const isDateInRange = (date: Date | null): boolean => {
    if (!date || !tempStartDate) return false
    if (!tempEndDate && hoveredDate && tempStartDate) {
      const hoverEnd = hoveredDate >= tempStartDate ? hoveredDate : tempStartDate
      const hoverStart = hoveredDate >= tempStartDate ? tempStartDate : hoveredDate
      return date >= hoverStart && date <= hoverEnd
    }
    if (!tempEndDate) return false
    return date >= tempStartDate && date <= tempEndDate
  }

  const isStartDate = (date: Date | null): boolean => {
    return !!tempStartDate && !!date && date.getTime() === tempStartDate.getTime()
  }

  const isEndDate = (date: Date | null): boolean => {
    return !!tempEndDate && !!date && date.getTime() === tempEndDate.getTime()
  }

  const handleDateClick = (date: Date): void => {
    if (isDateDisabled(date)) return

    if (!tempStartDate || (tempStartDate && tempEndDate)) {
      setTempStartDate(date)
      setTempEndDate(null)
    } else {
      if (date >= tempStartDate) {
        setTempEndDate(date)
      } else {
        setTempEndDate(tempStartDate)
        setTempStartDate(date)
      }
    }
  }

  const formatDateRange = (): string => {
    if (!tempStartDate) return t.selectDates
    if (!tempEndDate) {
      return `${tempStartDate.getDate()} de ${t.monthNames[tempStartDate.getMonth()]} de ${tempStartDate.getFullYear()}`
    }
    return `${tempStartDate.getDate()} de ${t.monthNames[tempStartDate.getMonth()]} de ${tempStartDate.getFullYear()} - ${tempEndDate.getDate()} de ${t.monthNames[tempEndDate.getMonth()]} de ${tempEndDate.getFullYear()}`
  }

  const handlePrevMonth = (): void => {
    const newMonth = new Date(currentMonth)
    newMonth.setMonth(newMonth.getMonth() - 1)
    setCurrentMonth(newMonth)
  }

  const handleNextMonth = (): void => {
    const newMonth = new Date(currentMonth)
    newMonth.setMonth(newMonth.getMonth() + 1)
    setCurrentMonth(newMonth)
  }

  const handleCancel = (): void => {
    setIsOpen(false)
  }

  const handleApply = (): void => {
    if (tempStartDate && tempEndDate && onDateChange) {
      onDateChange({
        startDate: tempStartDate,
        endDate: tempEndDate,
      })
      setIsOpen(false)
    }
  }

  const handleChildClick = (event: React.MouseEvent<HTMLElement>): void => {
    if (disabled) return
    event.stopPropagation()
    setIsOpen(true)
  }

  const childrenWithProps = Children.map(children, (child) => {
    return cloneElement(child, {
      ref: triggerRef,
      onClick: handleChildClick,
      style: {
        ...child.props.style,
        // cursor: disabled ? 'not-allowed' : 'pointer',
      } as CSSProperties,
      //   disabled: disabled || child.props.disabled,
    })
  })

  return (
    <DateRangePickerContext.Provider
      value={{
        getDaysInMonth,
        handlePrevMonth,
        handleNextMonth,
        handleDateClick,
        isEndDate,
        isStartDate,
        isDateInRange,
        hoveredDate,
        setHoveredDate,
        isDateDisabled,
      }}
    >
      <div className="inline-block">
        {childrenWithProps}

        {isOpen &&
          createPortal(
            <div
              ref={calendarRef}
              className="fixed top-[var(--position-top)] left-[var(--position-left)] z-50 flex w-full max-w-[576px] flex-col gap-8 rounded-2xl bg-white p-6 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_rgba(255,255,255,0.25)] outline outline-[#F0F0F3]"
              style={
                {
                  '--position-top': `${calendarPosition.top}px`,
                  '--position-left': `${calendarPosition.left}px`,
                  pointerEvents: 'auto',
                } as CSSProperties
              }
            >
              <div className="flex w-full items-stretch gap-8">
                <RenderCalendar date={currentMonth} isLeftCalendar={true} />
                <RenderCalendar date={nextMonth} isLeftCalendar={false} />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                  <span className="font-inter font-medium text-[#1F2123] text-xs leading-none">
                    {formatDateRange()}
                  </span>
                  <span className="font-inter font-medium text-[#989EA4] text-[10px] leading-none tracking-tight">
                    {t.timezone}
                  </span>
                </div>

                <div className="flex justify-end gap-4">
                  <Button
                    onClick={handleCancel}
                    variant="ghost"
                    className="px-[30px]"
                    type="button"
                  >
                    {t.cancel}
                  </Button>
                  <Button
                    onClick={handleApply}
                    disabled={!tempStartDate || !tempEndDate}
                    className="px-[30px]"
                    colorScheme="black"
                    type="button"
                  >
                    {t.apply}
                  </Button>
                </div>
              </div>
            </div>,
            portalTarget || document.body,
          )}
      </div>
    </DateRangePickerContext.Provider>
  )
}
