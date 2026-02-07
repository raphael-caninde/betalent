import { endOfDay, endOfMonth, startOfDay, startOfMonth, subDays, subMonths } from 'date-fns'
import { useState } from 'react'
import { cn } from '@/shared/lib/classnames'

interface DateRange {
  from: string
  to: string
  period: string
}

interface LatestDateRangesPickerProps {
  period?: string | null
  onChange: (range: DateRange) => void
}

export const LatestDateRangesPicker: React.FC<LatestDateRangesPickerProps> = ({
  period,
  onChange,
}) => {
  const [activeRange, setActiveRange] = useState<LatestDateRangesPickerProps['period']>(period)

  const ranges = ['1D', '7D', '15D', '30D', '60D', '3M', '6M', '12M', '18M', '24M']

  const calculateRange = (range: string): DateRange => {
    const today = new Date()
    let from: Date
    let to: Date

    const isDays = range.endsWith('D')
    const value = Number.parseInt(range.replace(/[DM]/g, ''), 10)

    if (isDays) {
      to = endOfDay(subDays(today, 1))
      from = startOfDay(subDays(today, value))
    } else {
      const startMonth = subMonths(today, value)
      from = startOfMonth(startMonth)
      const endMonth = subMonths(today, 1)
      to = endOfMonth(endMonth)
    }

    return {
      from: from.toISOString(),
      to: to.toISOString(),
      period: range,
    }
  }

  const handleRangeClick = (range: string) => {
    if (activeRange === range) {
      setActiveRange(null)
      onChange({ from: '', to: '', period: '' })
    } else {
      setActiveRange(range)
      const newRange = calculateRange(range)
      onChange(newRange)
    }
  }

  return (
    <div className="grid grid-cols-5 gap-2">
      {ranges.map((range) => (
        <button
          key={range}
          type="button"
          className={cn(
            'flex h-8 w-full max-w-16 items-center justify-center rounded-md !hover:bg-red-200 font-semibold text-neutral-900 text-xs leading-tight shadow-sm transition-colors duration-300 ease-in-out',
            {
              'border-none bg-neutral-900 text-[#FAFAFA]': activeRange === range,
              'border-slate-100 bg-[#FAFAFA] shadow-inner': activeRange !== range,
            },
          )}
          onClick={() => handleRangeClick(range)}
        >
          {range}
        </button>
      ))}
    </div>
  )
}
