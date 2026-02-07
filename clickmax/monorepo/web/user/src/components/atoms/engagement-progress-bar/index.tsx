import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib/classnames'
import Icons from '../icons'

interface EngagementProgressBarProps {
  value: number
  className?: string
}

export default function EngagementProgressBar({ value, className }: EngagementProgressBarProps) {
  const { t: translations } = useTranslation()
  const t = translations('Leads.Analytics.EngagementProgressBar', {
    returnObjects: true,
  })

  const getTextForValue = (value: number) => {
    if (value < 21) return t.veryLow
    if (value < 54) return t.low
    if (value < 76) return t.medium
    if (value < 96) return t.high
    return t.veryHigh
  }
  const text = getTextForValue(value)

  return (
    <div className="flex w-full items-center gap-2">
      <div className={cn('relative h-1 w-full rounded-full bg-gray-200', className)}>
        <div className="-ml-2 absolute bottom-2" style={{ left: `${value}%` }}>
          <Icons.Polygon />
        </div>
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#84DDDB] via-[#89E1AF] to-[#B5ED7A] transition-width duration-300 ease-in-out"
          style={{ width: `${value}%` }}
        />
      </div>
      <p className="whitespace-nowrap font-semibold text-[9px] text-gray-500 uppercase">{text}</p>
    </div>
  )
}
