import { Tabs } from '@clickmax/ui'
import { CurrencyDollar, DownloadSimple } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import useRouterHook from '@/hook/use-router'
import { useUserQuery } from '@/services/user/use-user-query'
import { FlowsOverview } from '../flows-overview'
import { FunnelAnalytics } from '../funnel-analytics'
import { LeadsOverview } from '../leads-overview'
import { PagesOverview } from '../pages-overview'
import { ProductsOverview } from '../products-overview'
import { RecentActivities } from '../recent-activities'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const { isOverview, orgSlug } = useRouterHook()
  const { data: profile } = useUserQuery()
  const blockedEmails = [
    'leandro@inkmustache.com',
    'tools+products@bilhon.tech',
    'teste@clickmax.io',
  ]

  const isBlocked = blockedEmails.includes(profile?.profile.email ?? '')

  if (isBlocked) {
    return <div>{t.notAvailable}</div>
  }

  return (
    <div className="flex w-full flex-col">
      <Tabs.TabsGroup className="hidden">
        <Tabs.TabItem active={isOverview}>
          <Link to={`/${orgSlug}/creator/overview`}>{t.Tabs.general}</Link>
        </Tabs.TabItem>
      </Tabs.TabsGroup>

      <div className="flex flex-col gap-6">
        <FunnelAnalytics />
        <RecentActivities />

        <div className="relative flex w-full flex-col gap-6 overflow-hidden rounded-2xl bg-neutral-50/95 p-4 shadow-[inset_0px_2px_0px_0px_rgba(255,255,255,1.00)] outline outline-1 outline-white sm:p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="inline-flex h-8 min-w-8 items-center justify-center overflow-hidden rounded-3xl bg-[#2D3135] shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-[1.50px] outline-white/10 outline-offset-[-1.50px]">
                <CurrencyDollar className="h-4 w-4 text-[#D4FF00]" />
              </div>

              <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-xl">
                {t.General.topRevenueGenerators}
              </span>
            </div>

            <a
              href={`${import.meta.env.VITE_PAYMENTS_API_BASE_URL}/dashboard/my-sales/csv`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center overflow-hidden rounded-full bg-[#FCFCFD]/80 shadow-[0px_0px_0px_1.5px_rgba(60,68,77,0.05),_0px_1px_1px_0px_rgba(60,68,77,0.05),_0px_2px_3px_0px_rgba(60,68,77,0.04),_0px_4px_8px_-2px_rgba(60,68,77,0.04)] hover:cursor-pointer hover:bg-gray-100"
            >
              <DownloadSimple className="size-5 text-[#1C2024]" />
            </a>
          </div>

          <ProductsOverview />

          <div className="flex flex-col items-stretch gap-6 lg:flex-row">
            <PagesOverview />
            <LeadsOverview />
          </div>

          <div className="flex flex-col items-stretch gap-6 lg:flex-row">
            {/* <FunnelOverview /> */}
            <FlowsOverview />
          </div>
        </div>
      </div>
    </div>
  )
}
