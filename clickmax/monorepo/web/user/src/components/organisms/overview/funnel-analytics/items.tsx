import type { GetFunnelAnalytics2xxSteps } from '@clickmax/crm-sdk'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import { cn } from '@/shared/lib/classnames'
import { formatNumber } from '@/utils/format-number'

type Props = {
  className?: string
  steps?: GetFunnelAnalytics2xxSteps
}

export const Item1 = ({ className, steps }: Props) => {
  const { t: translations, i18n } = useTranslation()
  const t = translations('Overview', { returnObjects: true })

  const value = !steps?.totalVisitors ? 0 : (steps?.totalLeads || 0) / (steps?.totalVisitors || 0)

  return (
    <div className={cn('relative flex h-full flex-col justify-between', className)}>
      <div className="-top-[3.5px] -bottom-[5px] -right-[3px] justify-items absolute flex h-full w-[1.50px] flex-col items-center">
        <div className="-translate-x-1/2 absolute top-0 left-1/2 min-h-1.5 min-w-1.5 self-stretch rounded-full bg-[#F0F0F3]" />
        <div className="h-full w-full rounded-full bg-[#F0F0F3]" />
      </div>

      <div className="flex flex-col gap-2 p-4 sm:p-8">
        <span className="font-plus-jakarta-sans font-semibold text-[#B9BBC6] text-xl">01</span>
        <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-lg sm:text-2xl">
          {t.General.attractAudience}
        </span>
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'flex items-center justify-center gap-1 overflow-hidden rounded-[122px] bg-[#1C2024] px-2.5 py-1 shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-1 outline-white/10 outline-offset-[-1px]',
              {
                hidden: value === 0,
              },
            )}
          >
            <IconsAtoms.ArrowRightv2
              className={cn('hidden h-3 w-3 text-[#D4FF00]', {
                'rotate-[270deg]': value > 0,
                '-rotate-[270deg] text-red-500': value < 0,
              })}
            />
            <div className="font-inter font-semibold text-[#FCFCFD] text-[10px]">
              {formatNumber(i18n.language, Math.round(value * 100) / 100, {
                style: 'percent',
                maximumFractionDigits: 2,
              })}
            </div>
          </div>
          <span className="font-normal text-[#80838D] text-xs">{t.General.averageLeadPrice}</span>
        </div>
      </div>
    </div>
  )
}

export const Item2 = ({ className, steps }: Props) => {
  const { t: translations, i18n } = useTranslation()
  const t = translations('Overview', { returnObjects: true })

  const value = !steps?.totalMessagesSent
    ? 0
    : (steps?.totalEngagedContacts || 0) / (steps?.totalMessagesSent || 0)

  return (
    <div className={cn('relative flex h-full flex-col justify-between', className)}>
      <div className="-top-[3.5px] -bottom-[5px] -right-[3px] justify-items absolute flex h-full w-[1.50px] flex-col items-center">
        <div className="-translate-x-1/2 absolute top-0 left-1/2 min-h-1.5 min-w-1.5 self-stretch rounded-full bg-[#F0F0F3]" />
        <div className="h-full w-full rounded-full bg-[#F0F0F3]" />
      </div>

      <div className="flex flex-col gap-2 p-4 sm:p-8">
        <span className="font-plus-jakarta-sans font-semibold text-[#B9BBC6] text-xl">02</span>
        <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-lg sm:text-2xl">
          {t.General.prepareForSale}
        </span>
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'flex items-center justify-center gap-1 overflow-hidden rounded-[122px] bg-[#1C2024] px-2.5 py-1 shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-1 outline-white/10 outline-offset-[-1px]',
              {
                hidden: value === 0,
              },
            )}
          >
            <IconsAtoms.ArrowRightv2
              className={cn('hidden h-3 w-3 text-[#D4FF00]', {
                'rotate-[270deg]': value > 0,
                '-rotate-[270deg] text-red-500': value < 0,
              })}
            />
            <div className="font-inter font-semibold text-[#FCFCFD] text-[10px]">
              {formatNumber(i18n.language, Math.round(value * 100) / 100, {
                style: 'percent',
                maximumFractionDigits: 2,
              })}
            </div>
          </div>
          <span className="font-normal text-[#80838D] text-xs">
            {t.General.engagementWithMessages}
          </span>
        </div>
      </div>
    </div>
  )
}

export const Item3 = ({ className, steps }: Props) => {
  const { t: translations, i18n } = useTranslation()
  const t = translations('Overview', { returnObjects: true })

  const value = !steps?.totalOfferViews
    ? 0
    : (steps?.totalProductsSold || 0) / (steps?.totalOfferViews || 0)

  return (
    <div className={cn('relative flex h-full flex-col justify-between', className)}>
      <div className="flex flex-col gap-2 p-4 sm:p-8">
        <span className="font-plus-jakarta-sans font-semibold text-[#B9BBC6] text-xl">03</span>
        <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-lg sm:text-2xl">
          {t.General.sell}
        </span>
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'flex items-center justify-center gap-1 overflow-hidden rounded-[122px] bg-[#1C2024] px-2.5 py-1 shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-1 outline-white/10 outline-offset-[-1px]',
              {
                hidden: value === 0,
              },
            )}
          >
            <IconsAtoms.ArrowRightv2
              className={cn('hidden h-3 w-3 text-[#D4FF00]', {
                'rotate-[270deg]': value > 0,
                '-rotate-[270deg] text-red-500': value < 0,
              })}
            />
            <div className="font-inter font-semibold text-[#FCFCFD] text-[10px]">
              {formatNumber(i18n.language, Math.round(value * 100) / 100, {
                style: 'percent',
                maximumFractionDigits: 2,
              })}
            </div>
          </div>
          <span className="font-normal text-[#80838D] text-xs">{t.General.salesConversion}</span>
        </div>
      </div>
    </div>
  )
}
