import { BadgeIcon, Button } from '@clickmax/ui'
import { CursorClick, Funnel, FunnelSimple, Money, TrendUp } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import { EmptyState } from '@/components/molecules/empty-state'
import useRouterHook from '@/hook/use-router'
import { useGetFunnelsOverview } from '@/services/crm/use-crm-query'
import { formatCurrency } from '@/utils/format-currency'
import { TopFunnel } from './top-funnel'

export const FunnelOverview = () => {
  const { t: translations } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const { orgSlug, projectSlug } = useRouterHook()
  const { data: dataFunnelsOverview } = useGetFunnelsOverview({
    projectSlug,
  })

  return (
    <div className="flex h-full w-full flex-1 flex-col gap-6 rounded-2xl bg-[#F9F9FB] p-4 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm sm:p-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="inline-flex h-8 min-w-8 items-center justify-center overflow-hidden rounded-3xl bg-[#2D3135] shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
            <Funnel className="size-4 text-[#D4FF00]" />
          </div>

          <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-lg">
            {t.General.salesFunnels}
          </span>
        </div>

        <Button size="small" asChild className="hidden items-center gap-3 sm:flex">
          <Link to={`/${orgSlug}/creator/funnels`}>
            <span className="mx-auto flex-1 text-center">{t.General.newSalesFunnel}</span>
            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-4">
        <div className="flex h-full w-full items-center gap-4 overflow-hidden rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
          <div className="flex flex-1 flex-col gap-0 sm:gap-2">
            <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-xl">
              {dataFunnelsOverview?.totalFunnels || 0}
            </span>
            <span className="font-inter font-normal text-[#80838D] text-xs">
              {t.General.totalFunnel}
            </span>
          </div>

          <BadgeIcon>
            <FunnelSimple />
          </BadgeIcon>
        </div>

        <div className="flex h-full w-full items-center gap-4 overflow-hidden rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
          <div className="flex flex-1 flex-col gap-0 sm:gap-2">
            <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-xl">
              {dataFunnelsOverview?.averageConversion || 0}
            </span>
            <span className="font-inter font-normal text-[#80838D] text-xs">
              {t.General.averageConversion}
            </span>
          </div>

          <BadgeIcon>
            <TrendUp />
          </BadgeIcon>
        </div>

        <div className="flex h-full w-full items-center gap-4 overflow-hidden rounded-2xl bg-white/80 p-6 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.06),_0px_4px_8px_-2px_rgba(60,68,77,0.06),_0px_2px_3px_0px_rgba(60,68,77,0.04),_inset_0px_2px_0px_0px_rgba(255,255,255,0.00)] backdrop-blur-sm">
          <div className="flex flex-1 flex-col gap-0 sm:gap-2">
            <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-xl">
              {dataFunnelsOverview?.totalAccess || 0}
            </span>
            <span className="font-inter font-normal text-[#80838D] text-xs">
              {t.General.totalHits}
            </span>
          </div>

          <BadgeIcon>
            <CursorClick />
          </BadgeIcon>
        </div>

        <div className="flex h-full w-full items-center gap-4 overflow-hidden rounded-2xl bg-[#1C2024] p-6 shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
          <div className="flex flex-1 flex-col gap-0 sm:gap-2">
            <span className="font-plus-jakarta-sans font-semibold text-[#FCFCFD] text-base sm:text-xl">
              {formatCurrency(dataFunnelsOverview?.totalRevenue || 0)}
            </span>
            <span className="font-inter font-normal text-[#DEE0E2] text-xs">
              {t.General.totalEarnings}
            </span>
          </div>

          <BadgeIcon colorScheme="dark">
            <Money />
          </BadgeIcon>
        </div>
      </div>

      <span className="font-bold font-plus-jakarta-sans text-[#1C2024] text-base">
        {t.General.biggestConversionFunnel}
      </span>

      <div className="flex rounded-2xl bg-[#1F2123] p-4 shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
        {dataFunnelsOverview?.topFunnel?.id ? (
          <TopFunnel funnel={dataFunnelsOverview.topFunnel} />
        ) : (
          <EmptyState
            title={t.General.funnelsOverviewNotFound}
            titleClassName="text-[#EDEEEF]"
            showImage={false}
          >
            <Button
              size="small"
              variant="solid"
              colorScheme="black"
              asChild
              className="mt-auto flex w-full max-w-full items-center gap-3 sm:max-w-max"
            >
              <Link to={`/${orgSlug}/creator/funnels`}>
                <span className="mx-auto flex-1 text-center">{t.General.newSalesFunnel}</span>
                <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
                  <div className="flex size-6 items-center justify-center rounded-full bg-[#D4FF00]">
                    <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#1C2024] transition-colors" />
                  </div>
                </div>
              </Link>
            </Button>
          </EmptyState>
        )}
      </div>

      {Boolean(dataFunnelsOverview?.topFunnel?.id) && (
        <Button
          size="small"
          asChild
          className="mt-auto flex w-full max-w-full items-center gap-3 sm:hidden"
        >
          <Link to={`/${orgSlug}/creator/funnels`}>
            <span className="mx-auto flex-1 text-center">{t.General.newSalesFunnel}</span>
            <div className='relative before:absolute before:inset-[1px] before:rounded-full before:border-[1.5px] before:border-transparent before:content-[""] before:[-webkit-mask-composite:_xor] before:[-webkit-mask:linear-gradient(#fff_0_0)_padding-box,_linear-gradient(#fff_0_0)] before:[background:_linear-gradient(to_bottom,_rgba(255,_255,_255,_0.12),_transparent)_border-box] before:[mask-composite:_exclude]'>
              <div className="flex size-6 items-center justify-center rounded-full bg-[#1C2024]">
                <IconsAtoms.ArrowRightv2 className="h-3 w-3 rotate-[-45deg] text-[#D4FF00] transition-colors" />
              </div>
            </div>
          </Link>
        </Button>
      )}
    </div>
  )
}
