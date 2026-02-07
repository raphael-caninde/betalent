import type { GetFunnelAnalytics2xxSteps } from '@clickmax/crm-sdk'
import { ResponsiveFunnel } from '@nivo/funnel'
import { TrendDown } from '@phosphor-icons/react'
import { Link } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import IconsAtoms from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useGetFunnelAnalytics } from '@/services/crm/use-crm-query'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/utils/format-currency'
import { formatNumber } from '@/utils/format-number'
import { LoadingFunnelAnalytics } from '../loading'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
  ContentGrapich,
  ContentTrigger,
} from './accordion-graphic'
import { Item1, Item2, Item3 } from './items'

const listLinearGradientSvg = [
  ['#85DDDA', '#70D6DF'],
  ['#70D6DF', '#7AD9D4'],
  ['#7AD9D4', '#99EAA3'],
  ['#99EAA3', '#A1E89B'],
  ['#A1E89B', '#B9EE77'],
  ['#B9EE77', '#B9EE77'],
]

function applyDefs(svgRoot: Element) {
  const SVG_NS = 'http://www.w3.org/2000/svg'
  const defs = document.createElementNS(SVG_NS, 'defs')

  for (let i = 0; i < listLinearGradientSvg.length; i++) {
    const grad = document.createElementNS(SVG_NS, 'linearGradient')
    grad.setAttribute('id', `combo-gradient-${i + 1}`)
    grad.setAttribute('x1', '0%')
    grad.setAttribute('y1', '0%')
    grad.setAttribute('x2', '100%')
    grad.setAttribute('y2', '0%')

    const stop1 = document.createElementNS(SVG_NS, 'stop')
    stop1.setAttribute('offset', '0%')
    stop1.setAttribute('stop-color', listLinearGradientSvg[i]?.[0] ?? '')

    const stop2 = document.createElementNS(SVG_NS, 'stop')
    stop2.setAttribute('offset', '100%')
    stop2.setAttribute('stop-color', listLinearGradientSvg[i]?.[1] ?? '')

    grad.appendChild(stop1)
    grad.appendChild(stop2)

    defs.appendChild(grad)
  }

  const isDefsExists = !!document.querySelector('#svg-funnel-chart svg defs')

  if (!isDefsExists) {
    svgRoot?.appendChild(defs)
  }
}

function HeaderFilters({ className }: { className?: string }) {
  const { t: translations } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  // const { filters: dashboardFilters } = useSnapshot(dashboardFiltersStore)
  // const { data: dataFunnels, isSuccess } = useListFunnelsQuery({
  //   perPage: 100,
  //   page: 1,
  //   projectSlug,
  // })

  // const filterByFunnelOptions = [
  //   {
  //     component: dataFunnels?.data?.map((item, index) => {
  //       return (
  //         <div className="flex items-center justify-between p-3 pl-4" key={item.id}>
  //           <Checkbox
  //             id={`${index}-funnel`}
  //             checked={dashboardFilters.funnelIds.includes(item.id)}
  //             containerClass="gap-3"
  //             labelClass="font-inter font-normal text-[#484D4B] text-sm"
  //             label={item.name || ''}
  //             onCheckedChange={(checked) => {
  //               if (checked) {
  //                 dashboardFiltersActions.set('funnelIds', item?.id || '')
  //                 return
  //               }
  //               dashboardFiltersActions.remove('funnelIds', item?.id || '')
  //             }}
  //           />
  //         </div>
  //       )
  //     }),
  //   },
  // ]

  return (
    <div className={cn('items-center justify-between p-6', className)}>
      <div className="flex items-center gap-4">
        <div className="h-2 w-2 rounded-full bg-lime-400" />
        <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-base sm:text-lg">
          {t.General.eagleVision}
        </span>
      </div>

      {/* <DropdownPortal
            options={filterByFunnelOptions}
            clearButtonFunction={() => dashboardFiltersActions.resetSingleFilter('funnelIds')}
            disabledClearButton={dashboardFilters.funnelIds.length === 0}
            selectAllButtonFunction={() =>
              dashboardFiltersActions.setAll(
                'funnelIds',
                dataFunnels?.data
                  .filter((item) => typeof item.id === 'string')
                  .map((item) => item.id) as string[],
              )
            }
            disabledSelectAllButton={
              dashboardFilters.funnelIds.length === dataFunnels?.data?.length
            }
          >
            <div className="flex items-center gap-2">
              <span
                className={cn({
                  'font-inter font-medium text-[#00AEFF]': dashboardFilters.funnelIds.length > 0,
                })}
              >
                {dashboardFilters.funnelIds.length > 0
                  ? dashboardFilters.funnelIds.length === 1
                    ? t.General.Filter.funnelOne
                    : t.General.Filter.funnelCount.replace(
                        '{count}',
                        String(dashboardFilters.funnelIds.length),
                      )
                  : t.General.Filter.funnel}
              </span>

              {dashboardFilters.funnelIds.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault()
                      dashboardFiltersActions.resetSingleFilter('funnelIds')
                    }}
                  >
                    <IconsAtoms.Backward className="text-[#FF0052]" />
                  </button>
                  <div className="h-[16px] w-px bg-[#EDEEEF]" />
                </>
              )}
            </div>
          </DropdownPortal> */}
    </div>
  )
}

export const FunnelAnalytics = () => {
  const { t: translations, i18n } = useTranslation()
  const t = translations('Overview', { returnObjects: true })
  const { orgSlug, projectSlug } = useRouterHook()
  // const { filters: dashboardFilters } = useSnapshot(dashboardFiltersStore)
  const { data: dataFunnelAnalytics, isLoading: isLoadingFunnelAnalytics } = useGetFunnelAnalytics({
    // funnelIds: dashboardFilters?.funnelIds ? [...dashboardFilters.funnelIds] : [],
    projectSlug,
  })

  useEffect(() => {
    const interval = setInterval(() => {
      const svgRoot = document.querySelector('#svg-funnel-chart svg')
      if (svgRoot) {
        clearInterval(interval)
        applyDefs(svgRoot)
      }
    }, 500)
  }, [])

  if (isLoadingFunnelAnalytics) {
    return <LoadingFunnelAnalytics />
  }

  return (
    <div className="flex w-full flex-col overflow-hidden rounded-2xl shadow-[inset_0px_-3px_0px_0px_rgba(255,255,255,1.00)] outline outline-[#F0F0F3] outline-[1.50px] outline-offset-[-1.50px] lg:flex-row">
      <HeaderFilters className="flex pb-0 lg:hidden" />

      <div className="order-3 flex w-auto flex-1 flex-col lg:order-1">
        <HeaderFilters className="hidden lg:flex" />

        <div className="flex flex-col border-[#F0F0F3] border-t-[1.50px] bg-gradient-to-r from-[#F6FBF6] to-[#FBFBFC]">
          <div className="hidden sm:grid sm:grid-cols-3">
            <Item1 steps={dataFunnelAnalytics?.steps} />
            <Item2 steps={dataFunnelAnalytics?.steps} />
            <Item3 steps={dataFunnelAnalytics?.steps} />
          </div>
          <div className="relative flex h-72 w-full">
            <div
              id="svg-funnel-chart"
              className={cn('absolute inset-0 h-full w-full', {
                'opacity-30':
                  dataFunnelAnalytics?.stats?.totalVisitors === 1 &&
                  dataFunnelAnalytics?.stats?.totalLeads === 0.1 &&
                  dataFunnelAnalytics?.stats?.totalMessagesSent === 0.1 &&
                  dataFunnelAnalytics?.stats?.totalEngagedContacts === 0.1 &&
                  dataFunnelAnalytics?.stats?.totalOfferViews === 0.1 &&
                  dataFunnelAnalytics?.stats?.totalProductsSold === 0.1,
              })}
            >
              <ResponsiveFunnel
                colors={[
                  'url(#combo-gradient-1)',
                  'url(#combo-gradient-2)',
                  'url(#combo-gradient-3)',
                  'url(#combo-gradient-4)',
                  'url(#combo-gradient-5)',
                  'url(#combo-gradient-6)',
                ]}
                tooltip={({ part }) => {
                  const { data } = part
                  const orderLabel = [
                    {
                      id: 'totalVisitors',
                      color: listLinearGradientSvg[0],
                    },
                    {
                      id: 'totalLeads',
                      color: listLinearGradientSvg[1],
                    },
                    {
                      id: 'totalMessagesSent',
                      color: listLinearGradientSvg[2],
                    },
                    {
                      id: 'totalEngagedContacts',
                      color: listLinearGradientSvg[3],
                    },
                    {
                      id: 'totalOfferViews',
                      color: listLinearGradientSvg[4],
                    },
                    {
                      id: 'totalProductsSold',
                      color: listLinearGradientSvg[5],
                    },
                  ]

                  return (
                    <div className="flex items-center gap-1 rounded-sm bg-white px-4 py-2 shadow-box-shadow">
                      <div
                        className="h-4 w-4"
                        style={{
                          backgroundImage: `linear-gradient(to right, ${orderLabel.find(({ id }) => id === data.id)?.color?.[0]}, ${orderLabel.find(({ id }) => id === data.id)?.color?.[1]})`,
                        }}
                      />
                      <span className="font-normal font-plus-jakarta-sans text-[#1C2024] text-xs">
                        {data.label}:
                      </span>
                      <span className="font-black font-inter text-[#1C2024] text-sm">
                        {formatNumber(
                          i18n.language,
                          dataFunnelAnalytics?.steps?.[
                            data.id as keyof GetFunnelAnalytics2xxSteps
                          ] || 0,
                        )}
                      </span>
                    </div>
                  )
                }}
                data={[
                  {
                    id: 'totalVisitors',
                    value: dataFunnelAnalytics?.stats?.totalVisitors || 0,
                    label: t.General.accessedTheFunnel,
                  },
                  {
                    id: 'totalLeads',
                    value: dataFunnelAnalytics?.stats?.totalLeads || 0,
                    label: t.General.capturedContacts,
                  },
                  {
                    id: 'totalMessagesSent',
                    value: dataFunnelAnalytics?.stats?.totalMessagesSent || 0,
                    label: t.General.sentMessage,
                  },
                  {
                    id: 'totalEngagedContacts',
                    value: dataFunnelAnalytics?.stats?.totalEngagedContacts || 0,
                    label: t.General.contactsEngaged,
                  },
                  {
                    id: 'totalOfferViews',
                    value: dataFunnelAnalytics?.stats?.totalOfferViews || 0,
                    label: t.General.accessedTheOffer,
                  },
                  {
                    id: 'totalProductsSold',
                    value: dataFunnelAnalytics?.stats?.totalProductsSold || 0,
                    label: t.General.productsSold,
                  },
                ]}
                direction="horizontal"
                margin={{
                  bottom: 40,
                  top: 40,
                }}
                borderWidth={20}
                borderOpacity={0.15}
                currentBorderWidth={55}
                currentPartSizeExtension={10}
                layers={['parts']}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-0">
            {/* Item 1 */}
            <div className="flex flex-col gap-4">
              <Item1 className="flex sm:hidden" />
              <div className="flex h-full flex-wrap gap-4 px-4 sm:p-8">
                <div className="flex w-full min-w-[135px] flex-1 flex-col">
                  <div className="inline-flex flex-1 flex-col items-start justify-center gap-1 overflow-hidden rounded-xl bg-[#FCFCFD]/90 px-6 py-4 bg-blend-color-burn shadow-[0px_0px_0px_1px_rgba(60,68,77,0.04),_0px_0.75px_0.75px_0px_rgba(60,68,77,0.04),_0px_2px_3px_0px_rgba(60,68,77,0.03),_0px_4px_8px_-2px_rgba(60,68,77,0.03),_inset_-1px_-1px_0px_0px_rgba(255,255,255,0.80)] backdrop-blur-sm">
                    <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-xl">
                      {formatNumber(i18n.language, dataFunnelAnalytics?.steps?.totalVisitors || 0)}
                    </span>
                    <span className="font-inter font-normal text-[#80838D] text-xs">
                      {t.General.accessedTheFunnel}
                    </span>
                  </div>
                  <Link
                    to={`/${orgSlug}/creator/funnels`}
                    className="-mt-5 mx-0.5 flex items-center justify-center gap-1.5 rounded-xl bg-[#D4FF00] px-1.5 pt-8 pb-3 shadow-[inset_-1px_-1px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1px_0px_0px_rgba(233,255,186,1.00)]"
                  >
                    <span className="font-inter font-medium text-[#1C2024] text-xs">
                      {t.General.improveCapture}
                    </span>
                    <IconsAtoms.NewCaret className="size-4 text-[#1C2024]" />
                  </Link>
                </div>

                <div className="flex w-full min-w-[135px] flex-1 flex-col">
                  <div className="inline-flex flex-1 flex-col items-start justify-center gap-1 overflow-hidden rounded-xl bg-[#FCFCFD]/90 px-6 py-4 bg-blend-color-burn shadow-[0px_0px_0px_1px_rgba(60,68,77,0.04),_0px_0.75px_0.75px_0px_rgba(60,68,77,0.04),_0px_2px_3px_0px_rgba(60,68,77,0.03),_0px_4px_8px_-2px_rgba(60,68,77,0.03),_inset_-1px_-1px_0px_0px_rgba(255,255,255,0.80)] backdrop-blur-sm">
                    <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-xl">
                      {formatNumber(i18n.language, dataFunnelAnalytics?.steps?.totalLeads || 0)}
                    </span>
                    <span className="font-inter font-normal text-[#80838D] text-xs">
                      {t.General.capturedContacts}
                    </span>
                  </div>
                  <Link
                    to={`/${orgSlug}/leads`}
                    className="-mt-5 mx-0.5 flex items-center justify-center gap-1.5 rounded-xl bg-[#D4FF00] px-1.5 pt-8 pb-3 shadow-[inset_-1px_-1px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1px_0px_0px_rgba(233,255,186,1.00)]"
                  >
                    <span className="font-inter font-medium text-[#1C2024] text-xs">
                      {t.General.viewContacts}
                    </span>
                    <IconsAtoms.NewCaret className="size-4 text-[#1C2024]" />
                  </Link>
                </div>
              </div>
            </div>
            {/* Item 2 */}
            <div className="flex flex-col gap-4">
              <Item2 className="flex sm:hidden" />
              <div className="flex h-full flex-wrap gap-4 px-4 sm:p-8">
                <div className="flex w-full min-w-[135px] flex-1 flex-col">
                  <div className="inline-flex flex-1 flex-col items-start justify-center gap-1 overflow-hidden rounded-xl bg-[#FCFCFD]/90 px-6 py-4 bg-blend-color-burn shadow-[0px_0px_0px_1px_rgba(60,68,77,0.04),_0px_0.75px_0.75px_0px_rgba(60,68,77,0.04),_0px_2px_3px_0px_rgba(60,68,77,0.03),_0px_4px_8px_-2px_rgba(60,68,77,0.03),_inset_-1px_-1px_0px_0px_rgba(255,255,255,0.80)] backdrop-blur-sm">
                    <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-xl">
                      {formatNumber(
                        i18n.language,
                        dataFunnelAnalytics?.steps?.totalMessagesSent || 0,
                      )}
                    </span>
                    <span className="font-inter font-normal text-[#80838D] text-xs">
                      {t.General.sentMessage}
                    </span>
                  </div>
                  <Link
                    to={`/${orgSlug}/creator/messages/whatsapp`}
                    className="-mt-5 mx-0.5 flex items-center justify-center gap-1.5 rounded-xl bg-[#D4FF00] px-1.5 pt-8 pb-3 shadow-[inset_-1px_-1px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1px_0px_0px_rgba(233,255,186,1.00)]"
                  >
                    <span className="font-inter font-medium text-[#1C2024] text-xs">
                      {t.General.viewMessages}
                    </span>
                    <IconsAtoms.NewCaret className="size-4 text-[#1C2024]" />
                  </Link>
                </div>

                <div className="flex w-full min-w-[135px] flex-1 flex-col">
                  <div className="inline-flex flex-1 flex-col items-start justify-center gap-1 overflow-hidden rounded-xl bg-[#FCFCFD]/90 px-6 py-4 bg-blend-color-burn shadow-[0px_0px_0px_1px_rgba(60,68,77,0.04),_0px_0.75px_0.75px_0px_rgba(60,68,77,0.04),_0px_2px_3px_0px_rgba(60,68,77,0.03),_0px_4px_8px_-2px_rgba(60,68,77,0.03),_inset_-1px_-1px_0px_0px_rgba(255,255,255,0.80)] backdrop-blur-sm">
                    <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-xl">
                      {formatNumber(
                        i18n.language,
                        dataFunnelAnalytics?.steps?.totalEngagedContacts || 0,
                      )}
                    </span>
                    <span className="font-inter font-normal text-[#80838D] text-xs">
                      {t.General.contactsEngaged}
                    </span>
                  </div>
                  <Link
                    to={`/${orgSlug}/leads`}
                    className="-mt-5 mx-0.5 flex items-center justify-center gap-1.5 rounded-xl bg-[#D4FF00] px-1.5 pt-8 pb-3 shadow-[inset_-1px_-1px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1px_0px_0px_rgba(233,255,186,1.00)]"
                  >
                    <span className="font-inter font-medium text-[#1C2024] text-xs">
                      {t.General.viewContacts}
                    </span>
                    <IconsAtoms.NewCaret className="size-4 text-[#1C2024]" />
                  </Link>
                </div>
              </div>
            </div>
            {/* Item 3 */}
            <div className="flex flex-col gap-4">
              <Item3 className="flex sm:hidden" />
              <div className="flex max-h-full flex-wrap gap-4 px-4 sm:p-8">
                <div className="flex w-full min-w-[135px] flex-1 flex-col">
                  <div className="inline-flex flex-1 flex-col items-start justify-center gap-1 overflow-hidden rounded-xl bg-[#FCFCFD]/90 px-6 py-4 bg-blend-color-burn shadow-[0px_0px_0px_1px_rgba(60,68,77,0.04),_0px_0.75px_0.75px_0px_rgba(60,68,77,0.04),_0px_2px_3px_0px_rgba(60,68,77,0.03),_0px_4px_8px_-2px_rgba(60,68,77,0.03),_inset_-1px_-1px_0px_0px_rgba(255,255,255,0.80)] backdrop-blur-sm">
                    <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-xl">
                      {formatNumber(
                        i18n.language,
                        dataFunnelAnalytics?.steps?.totalOfferViews || 0,
                      )}
                    </span>
                    <span className="font-inter font-normal text-[#80838D] text-xs">
                      {t.General.accessedTheOffer}
                    </span>
                  </div>
                  <Link
                    to={`/${orgSlug}/creator/pages`}
                    className="-mt-5 mx-0.5 flex items-center justify-center gap-1.5 rounded-xl bg-[#D4FF00] px-1.5 pt-8 pb-3 shadow-[inset_-1px_-1px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1px_0px_0px_rgba(233,255,186,1.00)]"
                  >
                    <span className="font-inter font-medium text-[#1C2024] text-xs">
                      {t.General.optimizePage}
                    </span>
                    <IconsAtoms.NewCaret className="size-4 text-[#1C2024]" />
                  </Link>
                </div>

                <div className="flex w-full min-w-[135px] flex-1 flex-col">
                  <div className="inline-flex flex-1 flex-col items-start justify-center gap-1 overflow-hidden rounded-xl bg-[#FCFCFD]/90 px-6 py-4 bg-blend-color-burn shadow-[0px_0px_0px_1px_rgba(60,68,77,0.04),_0px_0.75px_0.75px_0px_rgba(60,68,77,0.04),_0px_2px_3px_0px_rgba(60,68,77,0.03),_0px_4px_8px_-2px_rgba(60,68,77,0.03),_inset_-1px_-1px_0px_0px_rgba(255,255,255,0.80)] backdrop-blur-sm">
                    <span className="font-plus-jakarta-sans font-semibold text-[#1C2024] text-xl">
                      {formatNumber(
                        i18n.language,
                        dataFunnelAnalytics?.steps?.totalProductsSold || 0,
                      )}
                    </span>
                    <span className="font-inter font-normal text-[#80838D] text-xs">
                      {t.General.productsSold}
                    </span>
                  </div>
                  <Link
                    to={`/${orgSlug}/sales/my-sales`}
                    className="-mt-5 mx-0.5 flex items-center justify-center gap-1.5 rounded-xl bg-[#D4FF00] px-1.5 pt-8 pb-3 shadow-[inset_-1px_-1px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1px_0px_0px_rgba(233,255,186,1.00)]"
                  >
                    <span className="font-inter font-medium text-[#1C2024] text-xs">
                      {t.General.viewSales}
                    </span>
                    <IconsAtoms.NewCaret className="size-4 text-[#1C2024]" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="order-2 flex w-full p-4 lg:order-2 lg:max-w-96 lg:p-6 lg:pl-0">
        <div className="flex w-full flex-col gap-6 rounded-2xl p-4 shadow-[inset_2px_5px_0px_-2px_rgba(253,255,251,0.80)] outline outline-1 outline-zinc-200 outline-offset-[-1px] backdrop-blur-blur [background:_linear-gradient(0deg,_#00000005,_#00000005),_radial-gradient(100%_100%_at_100%_100%,_#d4ff001f,_#d4ff0000),_radial-gradient(100%_100%_at_0%_0%,_#00aeff0a,_#00aeff00),_#fafafa] sm:px-6 sm:py-5">
          <div className="flex items-start justify-between">
            <div className="flex flex-col">
              <div className="flex items-center gap-2">
                <span className="font-bold font-plus-jakarta-sans text-2xl text-[#1C2024] sm:text-3xl">
                  {formatCurrency(dataFunnelAnalytics?.steps?.totalInSales || 0)}
                </span>
                <div className="hidden items-center justify-center gap-1 overflow-hidden rounded-[122px] bg-[#1C2024] px-2 py-[5px] shadow-[0px_0px_0px_1px_rgba(28,32,36,1.00),_0px_1px_2px_0px_rgba(28,32,36,0.48)] outline outline-1 outline-white/10 outline-offset-[-1px]">
                  <IconsAtoms.ArrowRightv2 className="h-3 w-3 text-[#D4FF00]" />
                  <div className="font-inter font-semibold text-[#FCFCFD] text-[10px]">30%</div>
                </div>
              </div>
              <span className="font-inter font-normal text-[#60646C] text-sm sm:text-lg">
                {t.General.sales}
              </span>
            </div>

            <Link
              to={`/${orgSlug}/sales/my-sales`}
              className="flex h-7 w-7 items-center justify-center gap-2 rounded-[122px] bg-[#D4FF00] shadow-[inset_-1px_-1px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1px_0px_0px_rgba(233,255,186,1.00)]"
            >
              <IconsAtoms.ArrowRightv2 className="size-4 rotate-[-45deg] text-[#1C2024] [&_path]:stroke-[2px]" />
            </Link>
          </div>

          <div className="flex items-center gap-1.5">
            <div className="hidden h-3.5 w-full rounded-full bg-gradient-to-bl from-[#D4FF00] to-[#95FF00] shadow-[inset_-1.5px_-1.5px_0px_0px_rgba(161,244,0,1.00),_inset_0.5px_1.5px_0px_0px_rgba(226,255,166,1.00)]" />
            <div className="h-3.5 w-full rounded-full bg-[repeating-linear-gradient(-45deg,_#80838D,_#80838D_1.5px,_transparent_1.5px,_transparent_4.5px)] opacity-15" />
          </div>

          <div className="hidden items-center gap-2">
            <TrendDown className="text-[#1C2024]" />
            {/* <TrendUp className="text-[#1C2024]" /> */}
            <span className="font-inter font-medium text-[#8B8D98] text-xs">
              <span className="font-semibold text-[#1C2024]">270</span> {t.General.lessSales}
              {/* {t.General.moreSales} */}
            </span>
          </div>

          <Accordion
            className="flex flex-col gap-3"
            type="single"
            defaultValue="accordion-procuts-sold"
            collapsible
          >
            <AccordionItem value="accordion-procuts-sold">
              <AccordionTrigger>
                <ContentTrigger
                  label={t.General.productsSold}
                  value={formatNumber(
                    i18n.language,
                    dataFunnelAnalytics?.steps?.totalProductsSold || 0,
                  )}
                />
              </AccordionTrigger>
              <AccordionContent>
                <ContentGrapich
                  data={dataFunnelAnalytics?.salesHistory || []}
                  base="transactions"
                />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="accordion-leads">
              <AccordionTrigger>
                <ContentTrigger
                  label={t.General.contacts}
                  value={formatNumber(i18n.language, dataFunnelAnalytics?.steps?.totalLeads || 0)}
                />
              </AccordionTrigger>
              <AccordionContent>
                <ContentGrapich data={dataFunnelAnalytics?.salesHistory || []} base="leads" />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="accordion-messages-sent">
              <AccordionTrigger>
                <ContentTrigger
                  label={t.General.messages}
                  value={formatNumber(
                    i18n.language,
                    dataFunnelAnalytics?.steps?.totalMessagesSent || 0,
                  )}
                />
              </AccordionTrigger>
              <AccordionContent>
                <ContentGrapich
                  data={dataFunnelAnalytics?.salesHistory || []}
                  base="messagesSent"
                />
              </AccordionContent>
            </AccordionItem>
            <AccordionItem value="accordion-messages">
              <AccordionTrigger>
                <ContentTrigger
                  label={t.General.averageTicket}
                  value={formatCurrency(dataFunnelAnalytics?.steps?.averageTicket || 0)}
                />
              </AccordionTrigger>
              <AccordionContent>
                <ContentGrapich
                  data={dataFunnelAnalytics?.salesHistory || []}
                  base="averageTicket"
                  isPricing
                />
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>
      </div>
    </div>
  )
}
