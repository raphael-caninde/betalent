import { useTranslations } from 'next-intl'

export function BounceDisplay ({ bounceValue, type }) {
  const t = useTranslations('Leads.Analytics')
  return (
    <div className="flex items-center justify-between">
    <p className="text-2xl">{bounceValue}%</p>
    {type === 'bounceRate' && (
      <div className="bg-[#E7F7E1] rounded-[32px] w-10 h-5 flex items-center justify-center">
        <p className="text-[#3A9020] text-[9px]">{t('good')}</p>
      </div>
    )}
    {type === 'hardBounce' && (
      <div className="bg-[#FCE9E9] rounded-[32px] w-10 h-5 flex items-center justify-center">
        <p className="text-[#A81914] text-[9px]">{t('bad')}</p>
      </div>
    )}
    </div>
  )
}
