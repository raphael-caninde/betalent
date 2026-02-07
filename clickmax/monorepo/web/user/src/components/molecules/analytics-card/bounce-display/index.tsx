import { useTranslation } from 'react-i18next'

interface BounceDisplayProps {
  bounceValue: number
  type: 'bounceRate' | 'hardBounce'
}

export function BounceDisplay({ bounceValue, type }: BounceDisplayProps) {
  const { t: translations } = useTranslation()
  const t = translations('Leads.Analytics', {
    returnObjects: true,
  })

  return (
    <div className="flex items-center justify-between">
      <p className="text-2xl">{bounceValue}%</p>
      {type === 'bounceRate' && (
        <div className="flex h-5 w-10 items-center justify-center rounded-[32px] bg-[#E7F7E1]">
          <p className="text-[#3A9020] text-[9px]">{t.good}</p>
        </div>
      )}
      {type === 'hardBounce' && (
        <div className="flex h-5 w-10 items-center justify-center rounded-[32px] bg-[#FCE9E9]">
          <p className="text-[#A81914] text-[9px]">{t.bad}</p>
        </div>
      )}
    </div>
  )
}
