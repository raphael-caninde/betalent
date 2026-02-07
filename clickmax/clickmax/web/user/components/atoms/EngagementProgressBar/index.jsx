import { Icons } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { useTranslations } from 'next-intl'

export default function EngagementProgressBar ({ value, className }) {
  const t = useTranslations('Leads.Analytics.EngagementProgressBar')
  const getTextForValue = (value) => {
    if (value < 21) return t('veryLow')
    if (value < 54) return t('low')
    if (value < 76) return t('medium')
    if (value < 96) return t('high')
    return t('veryHigh')
  }
  const text = getTextForValue(value)

  return (
    <div className='w-full flex items-center gap-2'>
      <div className={cn('w-full bg-gray-200 rounded-full h-1 relative', className)}>
        <div className="absolute bottom-2 -ml-2" style={{ left: `${value}%` }}>
          <Icons.Polygon/>
        </div>
        <div
          className="bg-gradient-to-r from-green-400 via-yellow-400 to-red-500 h-full transition-width duration-300 ease-in-out rounded-full"
          style={{ width: `${value}%` }}
        />
      </div>
      <p className="text-[9px] text-gray-500 font-semibold whitespace-nowrap uppercase">
        {text}
      </p>
    </div>
  )
}
