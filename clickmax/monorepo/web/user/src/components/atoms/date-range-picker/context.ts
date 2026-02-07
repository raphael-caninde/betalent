import { createContext } from 'react'

export interface DateRangePickerContextType {
  getDaysInMonth: (date: Date) => (Date | null)[]
  handlePrevMonth: () => void
  handleNextMonth: () => void
  handleDateClick: (date: Date) => void
  isEndDate: (date: Date | null) => boolean
  isStartDate: (date: Date | null) => boolean
  isDateInRange: (date: Date | null) => boolean
  setHoveredDate: (date: Date | null) => void
  isDateDisabled: (date: Date) => boolean
  hoveredDate: Date | null
}

export const DateRangePickerContext = createContext<DateRangePickerContextType>({
  getDaysInMonth: () => [],
  handlePrevMonth: () => {},
  handleNextMonth: () => {},
  handleDateClick: () => {},
  isEndDate: () => false,
  isStartDate: () => false,
  isDateInRange: () => false,
  setHoveredDate: () => {},
  isDateDisabled: () => false,
  hoveredDate: null,
})
