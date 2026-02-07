import { useContext } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import Icons from '../icons'
import { DateRangePickerContext } from './context'

export function RenderCalendar({
  date,
  isLeftCalendar = true,
}: {
  date: Date
  isLeftCalendar: boolean
}) {
  const { t: translations } = useTranslation()
  const t = translations('Components.DateRangePicker', { returnObjects: true })
  const {
    handlePrevMonth,
    handleNextMonth,
    getDaysInMonth,
    handleDateClick,
    isEndDate,
    isStartDate,
    isDateInRange,
    hoveredDate,
    setHoveredDate,
    isDateDisabled,
  } = useContext(DateRangePickerContext)

  const days = getDaysInMonth(date)
  const daysLength = days.filter((day) => day !== null).length
  const month = date.getMonth()
  const year = date.getFullYear()

  function isFirstOfWeek(index: number) {
    return index % 7 === 0
  }

  function isLastOfWeek(index: number) {
    return index % 7 === 6
  }

  return (
    <div className="flex flex-1 flex-col gap-2">
      <div className="relative flex items-center justify-center">
        <button
          onClick={isLeftCalendar ? handlePrevMonth : handleNextMonth}
          className={cn(
            '-translate-y-1/2 absolute top-1/2 right-0 flex size-6 items-center justify-center rounded-md p-1.5 transition-colors hover:bg-gray-100',
            {
              'right-auto left-0 rotate-180': isLeftCalendar,
            },
          )}
          aria-label={`${isLeftCalendar ? 'Previous' : 'Next'} month`}
          type="button"
        >
          <Icons.ArrowRight className="size-6 stroke-[#1F2123]" />
        </button>
        <div className="flex items-center gap-2">
          <span className="font-inter font-medium text-[#1F2123] text-sm leading-tight">
            {t.monthNames[month]}
          </span>
          <span className="font-inter font-medium text-[#1F2123] text-sm leading-tight">
            {year}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7">
        {t.weekDays.map((day) => (
          <div
            key={day}
            className="w-full py-1 text-center font-inter font-medium text-[#989EA4] text-xs"
          >
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          if (!day) {
            return <div key={`empty-${index}`} className="aspect-square h-full w-full" />
          }

          const isInRange = isDateInRange(day)
          const isStart = isStartDate(day)
          const isEnd = isEndDate(day)
          const isDisabled = isDateDisabled(day)
          const isHovered =
            day.getDate() === hoveredDate?.getDate() && hoveredDate?.getMonth() === month
          const isHoveredPreviusDate =
            day.getDate() === (hoveredDate?.getDate() || 0) - 1 && hoveredDate?.getMonth() === month
          const isHoveredNextDate =
            day.getDate() === (hoveredDate?.getDate() || 0) + 1 && hoveredDate?.getMonth() === month

          const handleMouseEnter = () => {
            if (!isDisabled) {
              setHoveredDate(day)
            }
          }

          const handleMouseLeave = () => {
            setHoveredDate(null)
          }

          const handleClick = () => {
            handleDateClick(day)
          }

          return (
            <button
              key={`${day.getDate()}-${index}`}
              onClick={handleClick}
              onMouseEnter={handleMouseEnter}
              onMouseLeave={handleMouseLeave}
              disabled={isDisabled}
              type="button"
              className="group relative z-[1] flex aspect-square h-full w-full items-center justify-center transition-all duration-200"
              aria-label={`${day.getDate()} ${t.monthNames[month]} ${year}`}
            >
              <div
                className={cn(
                  'absolute inset-0 right-[-8px] left-[-8px] z-[1] bg-transparent transition-all duration-200',
                  {
                    'inset-0 rounded-lg bg-[#4FC7FF] text-[#065BA5]': isStart || isEnd,
                  },
                )}
              />
              <div
                className={cn(
                  'laeft-[-8px] absolute inset-0 right-[-8px] z-[0] bg-transparent transition-all duration-200',
                  {
                    'bg-[#B4E7FF]': isHovered || isInRange,
                    'right-0 rounded-lg': isHovered,
                    'rounded-l-lg':
                      (isInRange && isStart) ||
                      isFirstOfWeek(index) ||
                      day.getDate() === 1 ||
                      isHoveredNextDate,
                    'right-0 rounded-r-lg':
                      (isInRange && isEnd) ||
                      isLastOfWeek(index) ||
                      day.getDate() === daysLength ||
                      isHoveredPreviusDate,
                  },
                )}
              />
              <span
                className={cn(
                  'relative z-[2] font-medium text-[#1F2123] text-sm leading-tight transition-all duration-200 group-hover:text-[#065BA5]',
                  {
                    'text-[#065BA5]': isStart || isEnd,
                    'cursor-not-allowed text-[#1F2123]/40 group-hover:text-[#1F2123]/40':
                      isDisabled,
                  },
                )}
              >
                {day.getDate()}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}
