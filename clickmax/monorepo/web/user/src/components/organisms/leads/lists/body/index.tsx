import { Dropdown, Icons } from '@clickmax/ui'
import { Link } from '@tanstack/react-router'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import EngagementProgressBar from '@/components/atoms/engagement-progress-bar'
import LocalIcons from '@/components/atoms/icons'
import IconsAtoms from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'
import Tooltip from '@/components/atoms/tooltip'
import TooltipContent from '@/components/atoms/tooltip-content'
import AnalyticsCard from '@/components/molecules/analytics-card'
import ElevioModal from '@/components/molecules/elevio-modal'
import ExceededBanner from '@/components/molecules/exceeded-banner'
import useRouterHook from '@/hook/use-router'
import { useGetListsQuery } from '@/services/crm/use-crm-query'
import {
  useLoadLastOpenedMessagesByListIdsMutation,
  useLoadMessageMetricsByListIdsMutation,
  useLoadMessageMetricsPreviewByListIdsMutation,
} from '@/services/hermes/use-hermes-mutation'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { calculateDaysAgo, dayToString } from '@/shared/lib/date-helper'
import { openMessagesFromListDrawer } from '@/store/drawers/open-drawers'
import { listsStore } from '@/store/ducks/lists'
import { openDeleteListModal, openDuplicateListModal } from '@/store/modals/open-modals'
import { calculateRate } from '@/utils/calculate-rate'
import NotFound from '../not-found'
import Table from '../table'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('Lists.Body', { returnObjects: true })
  const t2 = translations('Leads.Analytics', { returnObjects: true })
  const { data: profile } = useUserQuery()
  const { filters } = useSnapshot(listsStore)
  const { orgSlug } = useRouterHook()
  const { data: listAll, isPending } = useGetListsQuery({
    page: filters.page,
    perPage: filters.perPage,
  })
  const { mutateAsync: loadMessageMetricsByListIds } = useLoadMessageMetricsByListIdsMutation()
  const { mutateAsync: loadLastOpenedMessagesByListIds } =
    useLoadLastOpenedMessagesByListIdsMutation()
  const {
    mutateAsync: loadMessageMetricsPreviewByListIds,
    data: showMessageMetricsPreviewByListIds,
  } = useLoadMessageMetricsPreviewByListIdsMutation()

  useEffect(() => {
    if (listAll && listAll?.data?.length > 0) {
      const listIds = listAll?.data?.map((list) => list.id)
      loadMessageMetricsByListIds({
        filter: { status: 'visualized', platform: 'email' },
        listIds: listIds?.filter((value) => typeof value === 'string'),
      })
      loadLastOpenedMessagesByListIds({
        n: 3,
        platform: 'email',
        listIds: listIds?.filter((value) => typeof value === 'string'),
      })
      loadMessageMetricsPreviewByListIds({
        filter: { status: 'visualized', platform: 'email' },
        listIds: listIds?.filter((value) => typeof value === 'string'),
      })
    }
  }, [listAll?.data])

  function menu(list: any) {
    return [
      {
        id: 'duplicate-list',
        action: () =>
          void openDuplicateListModal({
            name: list.name,
            id: list.id,
          }),
        href: null,
        label: t.duplicate,
        icon: Icons.Copy,
        close: false,
        danger: false,
        extraShow: false,
        extra: null,
      },
      {
        id: 'edit-list',
        action: null,
        href: `/${orgSlug}/leads/lists/${list.id}/edit`,
        label: t.edit,
        icon: Icons.Edit,
        close: false,
        danger: false,
        extraShow: false,
        extra: null,
      },
      {
        id: 'create-message',
        action: () =>
          void openMessagesFromListDrawer({
            listId: list.id,
            name: list.name,
            type: 'single',
          }),
        href: null,
        label: t.createMessage,
        icon: IconsAtoms.Send,
        close: false,
        danger: false,
        extraShow: false,
        extra: null,
      },
      {
        id: 'create-workflow',
        action: () =>
          void openMessagesFromListDrawer({
            listId: list.id,
            name: list.name,
            type: 'automation',
          }),
        href: null,
        label: t.createWorkflow,
        icon: IconsAtoms.MessageTree,
        close: false,
        danger: false,
        extraShow: false,
        extra: null,
      },
      {
        id: 'delete-list',
        action: () =>
          void openDeleteListModal({
            name: list.name,
            id: list.id,
          }),
        href: null,
        label: t.delete,
        icon: Icons.Delete,
        close: false,
        danger: true,
        extraShow: false,
        extra: null,
      },
    ]
  }

  const rowLinks = listAll?.data?.map((list) => `/${orgSlug}/leads/lists/${list.id}`)

  const rows = listAll?.data?.map((list) => {
    const listMetrics = showMessageMetricsPreviewByListIds?.[list.id] || {}
    const emailRate = calculateRate(listMetrics.email?.visualized?.rate)
    const whatsappRate = calculateRate(listMetrics.whatsapp?.visualized?.rate)
    const telegramRate = calculateRate(listMetrics.telegram?.visualized?.rate)

    const averageRate = Math.round((emailRate + whatsappRate + telegramRate) / 3)
    const tooltipData = [
      { label: t2.email, value: emailRate },
      { label: t2.whatsapp, value: whatsappRate },
      { label: t2.telegram, value: telegramRate },
    ]

    return [
      {
        item: (
          <div className="flex w-full items-center justify-between">
            <Tooltip message={list.name} side="top" delayDuration={100}>
              <Link to={`/${orgSlug}/leads/lists/${list.id}`}>
                <p className="font-medium text-[#03A0F0] text-sm">{list.name}</p>
              </Link>
            </Tooltip>
            <Dropdown.Root>
              <Dropdown.Trigger>
                <div className="cursor-pointer rounded-full bg-[#000000]/[.04] p-1.5">
                  <LocalIcons.Dots className="h-4 w-4 stroke-[#1f2123]" />
                </div>
              </Dropdown.Trigger>
              <Dropdown.Content
                arrowPadding={500}
                side="right"
                sideOffset={5}
                className="z-30 flex w-[60px] flex-col gap-1 rounded-2xl bg-[#FCFCFD] p-2 shadow-[0px_1px_3px_0px_rgba(28,32,36,0.07),_0px_12px_24px_0px_rgba(28,32,36,0.08),_inset_1px_3px_0px_0px_rgba(255,255,255,0.25)] outline outline-1 outline-[#F0F0F3]"
              >
                {menu(list).map((item) => {
                  const Component = item.href ? Link : 'button'
                  return (
                    <Dropdown.Item
                      key={item.id}
                      className="flex cursor-pointer items-center justify-start gap-2 rounded-xl px-3 py-2 hover:bg-[#000000]/[2%]"
                      onSelect={() => {
                        if (item.action) {
                          void item.action()
                        }
                      }}
                      asChild
                    >
                      <Component
                        {...(item.href ? { to: item.href! } : {})}
                        className="flex w-full items-center gap-2"
                      >
                        <div className="flex h-6 w-6 items-center justify-center">
                          <item.icon
                            className={cn('h-4 w-4 stroke-[#697077]', {
                              'stroke-[#C5004C]': item.danger,
                            })}
                          />
                        </div>
                        <span
                          className={cn('flex-1 text-left font-inter text-[#697077] text-sm', {
                            'text-[#C5004C]': item.danger,
                          })}
                        >
                          {item.label}
                        </span>
                        <span
                          className={cn(
                            'invisible font-inter font-medium text-[#84cc16] text-[10px]',
                            {
                              visible: item.extraShow,
                            },
                          )}
                        >
                          {item.extra}
                        </span>
                      </Component>
                    </Dropdown.Item>
                  )
                })}
                <Dropdown.Arrow className="fill-white" />
              </Dropdown.Content>
            </Dropdown.Root>
          </div>
        ),
        className:
          'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
      },
      {
        item: <p>{list.leadsCount ? list.leadsCount : 0}</p>,
        className: 'w-[180px] min-w-[180px] sm:rounded-l-[4px] pl-8',
      },
      {
        item: (
          <div className="flex flex-col gap-2">
            <span className="font-inter font-normal text-[#1F2123] text-sm leading-tight">
              {t.lastDays.replace('{date}', calculateDaysAgo(list.createdAt).toLocaleString())}
            </span>
            <span className="font-inter font-normal text-[#989EA4] text-xs leading-tight">
              {dayToString(list.createdAt)}
            </span>
          </div>
        ),
        className: 'w-[180px] min-w-[180px]',
      },
      {
        item: (
          <div className="flex w-full items-center justify-between gap-6">
            <TooltipContent
              content={
                <div className="flex flex-col gap-2">
                  {tooltipData?.map((item) => (
                    <div key={item.value} className="flex gap-2">
                      <p className="font-semibold text-[12px] text-gray-500">{item.label}:</p>
                      <p className="text-[12px] text-black-base">
                        {item.value ? `${item.value}%` : '-'}
                      </p>
                    </div>
                  ))}
                  <div className="flex gap-2">
                    <p className="font-semibold text-[#1B0570] text-[12px]">
                      {t2.Tooltip.average}:
                    </p>
                    <p className="text-[12px] text-black-base">
                      {averageRate ? `${averageRate}%` : '-'}
                    </p>
                  </div>
                </div>
              }
            >
              <div className="w-full">
                <EngagementProgressBar value={averageRate} className="max-w-[140px]" />
              </div>
            </TooltipContent>
          </div>
        ),
        noLink: true,
        className: 'w-[280px] min-w-[280px]',
      },
    ]
  })

  return (
    <div className="flex w-full flex-col gap-5">
      {listAll && listAll?.data?.length > 0 && (
        <div className="grid grid-cols-2 xs:grid-cols-1 gap-4 md:grid-cols-4">
          <AnalyticsCard type="list" engagementType="multiple" />
          <AnalyticsCard type="hot" />
          <div className="flex flex-col gap-4">
            <AnalyticsCard type="bounceRate" />
            <AnalyticsCard type="hardBounce" />
          </div>
          <AnalyticsCard type="spam" />
        </div>
      )}
      <div className="flex flex-col items-stretch gap-5 rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
        <ExceededBanner
          type="lists"
          current={listAll?.data?.length || 0}
          limit={profile?.access?.features?.funnels || 0}
        />
        {isPending ? (
          <Skeleton.Table className="mt-8 h-[600px] w-full max-w-[1436px] rounded-[4px]" />
        ) : listAll && listAll?.data?.length > 0 ? (
          <Table rows={rows} rowLinks={rowLinks} />
        ) : (
          <NotFound />
        )}
      </div>
      {rows && rows?.length > 0 && <ElevioModal category="Leads" />}
    </div>
  )
}
