import type { GetFunnelsOverview2xxTopFunnel } from '@clickmax/crm-sdk'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { formatCurrency } from '@/utils/format-currency'
import { formatNumber } from '@/utils/format-number'

type Props = {
  funnel: GetFunnelsOverview2xxTopFunnel
}

export function TopFunnel({ funnel }: Props) {
  const {
    t: translations,
    i18n: { language },
  } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const { orgSlug } = useRouterHook()

  return (
    <div className="flex w-full flex-col items-start gap-2.5 overflow-hidden bg-[url('/images/bg-dashboard-point.webp')] bg-cover bg-blend-darken backdrop-blur-blur sm:gap-6">
      <div className="flex w-full flex-row items-start justify-between gap-2.5 sm:gap-6">
        <div className="flex items-stretch gap-2 rounded-2xl p-2 [background:_linear-gradient(180deg,_rgb(31,_33,_35)_0%,_rgb(0,_0,_0)_100%)]">
          <img
            src={funnel.imageUrl || '/images/default-thumbnail.png'}
            alt="Funnel Img"
            className="-outline-offset-1 h-[44px] w-[44px] rounded-lg bg-white/[32%] object-cover outline outline-white/[32%] sm:h-[88px] sm:w-[88px]"
          />
        </div>

        <div className="flex flex-1 flex-col items-start gap-1.5 self-start sm:self-center">
          <span className="font-inter font-semibold text-[#EDEEEF] text-sm leading-tight sm:text-base">
            {funnel.name}
          </span>

          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center rounded-full bg-[#3A3D41] px-3 py-1">
              <span className="font-inter font-medium text-[#989EA4] text-[10px] leading-tight">
                {t.General.steps.replace('{steps}', funnel.etapas.toString())}
              </span>
            </div>
          </div>
        </div>

        <Link
          to={`/${orgSlug}/creator/funnels`}
          className="hidden h-7 w-7 items-center justify-center gap-2 rounded-[122px] bg-[#D4FF00] shadow-[inset_-1px_-1px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1px_0px_0px_rgba(233,255,186,1.00)] sm:flex"
        >
          <IconsAtoms.ArrowRightv2 className="size-4 rotate-[-45deg] text-[#1C2024] [&_path]:stroke-[2px]" />
        </Link>
      </div>

      <div className="flex w-full flex-col gap-2 rounded-3xl from-20% from-[#1F2123] to-[#000000] sm:bg-gradient-to-b sm:p-4">
        <div className="grid-cols grid gap-2 sm:grid-cols-3 lg:grid-cols-5">
          <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl p-4 outline outline-[1.50px] outline-white/[.04] outline-offset-[-1.50px] backdrop-blur-[6px] backdrop-blur-blur">
            <span className="font-bold font-plus-jakarta-sans text-[#EDEEEF] text-sm leading-tight">
              {formatNumber(language, funnel.access || 0)}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.General.accessHomePage}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl p-4 outline outline-[1.50px] outline-white/[.04] outline-offset-[-1.50px] backdrop-blur-[6px] backdrop-blur-blur">
            <span className="font-bold font-plus-jakarta-sans text-[#EDEEEF] text-sm leading-tight">
              {formatNumber(language, funnel.leads || 0)}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.General.registrations}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl p-4 outline outline-[1.50px] outline-white/[.04] outline-offset-[-1.50px] backdrop-blur-[6px] backdrop-blur-blur">
            <span className="font-bold font-plus-jakarta-sans text-[#EDEEEF] text-sm leading-tight">
              {formatNumber(language, funnel.buyers || 0)}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.General.buyers}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl p-4 outline outline-[1.50px] outline-white/[.04] outline-offset-[-1.50px] backdrop-blur-[6px] backdrop-blur-blur">
            <span className="font-bold font-plus-jakarta-sans text-[#C8EB00] text-sm leading-tight">
              {formatCurrency(funnel.revenue || 0)}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.General.revenue}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl p-4 outline outline-[1.50px] outline-white/[.04] outline-offset-[-1.50px] backdrop-blur-[6px] backdrop-blur-blur">
            <span className="font-bold font-plus-jakarta-sans text-[#EDEEEF] text-sm leading-tight">
              {formatCurrency(funnel.averageTicket || 0)}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.General.averageTicket}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl p-4 outline outline-[1.50px] outline-white/[.04] outline-offset-[-1.50px] backdrop-blur-[6px] backdrop-blur-blur 2xl:flex-row 2xl:items-center">
            <span className="font-bold font-plus-jakarta-sans text-[#EDEEEF] text-sm leading-tight">
              {formatNumber(language, funnel.conversionAccessToLeads || 0)}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.General.registrationsByViews}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl p-4 outline outline-[1.50px] outline-white/[.04] outline-offset-[-1.50px] backdrop-blur-[6px] backdrop-blur-blur 2xl:flex-row 2xl:items-center">
            <span className="font-bold font-plus-jakarta-sans text-[#EDEEEF] text-sm leading-tight">
              {formatNumber(language, funnel.conversionLeadsToBuyers || 0)}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.General.buyersByRegistrations}
            </p>
          </div>

          <div className="flex flex-col items-start gap-1 overflow-hidden rounded-2xl p-4 outline outline-[1.50px] outline-white/[.04] outline-offset-[-1.50px] backdrop-blur-[6px] backdrop-blur-blur 2xl:flex-row 2xl:items-center">
            <span className="font-bold font-plus-jakarta-sans text-[#EDEEEF] text-sm leading-tight">
              {formatNumber(language, funnel.conversionAccessToBuyers || 0)}
            </span>

            <p className="font-inter font-normal text-[#989ea4] text-xs leading-tight">
              {t.General.buyersByViews}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
