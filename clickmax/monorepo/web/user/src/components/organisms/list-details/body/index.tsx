import type {
  GetListById2xxFilterDateRange,
  GetListById2xxFilterFunnelsItem,
  GetListById2xxFilterPagesItem,
} from '@clickmax/crm-sdk'
import { Button } from '@clickmax/ui'
import { format } from 'date-fns'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import EngagementProgressBar from '@/components/atoms/engagement-progress-bar'
import IconsAtom from '@/components/atoms/icons'
import Skeleton from '@/components/atoms/skeleton'
import TooltipContent from '@/components/atoms/tooltip-content'
import AnalyticsCard from '@/components/molecules/analytics-card'
import ElevioModal from '@/components/molecules/elevio-modal'
import PaginationStates from '@/components/molecules/pagination-states'
import { TableBoxShadow } from '@/components/molecules/table/box-shadow'
import useRouterHook from '@/hook/use-router'
import { useGetListByIdQuery, useListLeadsQuery } from '@/services/crm/use-crm-query'
import { useLoadMessageMetricsPreviewByLeadIdsQuery } from '@/services/hermes/use-hermes-query'
import { dayToString } from '@/shared/lib/date-helper'
import { leadsFiltersActions, leadsFiltersStore } from '@/store/ducks/leads-filters'
import { calculateRate } from '@/utils/calculate-rate'
import NotFound from '../not-found'
import Table from '../table'

export default function Body() {
  const { t: translations } = useTranslation()
  const t = translations('ListDetails.Body', { returnObjects: true })
  const t2 = translations('Leads.Analytics', { returnObjects: true })

  const { listId, orgSlug } = useRouterHook()

  const { filters } = useSnapshot(leadsFiltersStore)

  const [filtersByList, setFiltersByList] = useState<{
    projects?: string[]
    tags?: string[]
    dateRange?: GetListById2xxFilterDateRange
    pages?: GetListById2xxFilterPagesItem[]
    excludes?: string[]
    funnels?: GetListById2xxFilterFunnelsItem[]
    utm_term?: string
    includes?: string[]
  }>({})

  const { data: show, isSuccess, isPending: isPendingShow } = useGetListByIdQuery(listId)

  useEffect(() => {
    if (isSuccess) {
      const projectIds = show?.filter?.projects?.map((project) => project.id) || []
      const tagIds = show?.filter?.tags?.map((tag) => tag.id) || []

      const filtersList = {
        ...show?.filter,
        projects: projectIds,
        tags: tagIds,
      }

      setFiltersByList(filtersList)
    }
  }, [show])

  const { data: detailsLeadsList, isPending } = useListLeadsQuery({
    filter: {
      ...filtersByList,
      excludes: filtersByList.excludes ? [...filtersByList.excludes] : [],
      funnels: filtersByList.funnels ? filtersByList.funnels.map((funnel) => funnel.id) : [],
      includes: filtersByList.includes ? [...filtersByList.includes] : [],
      pages: filtersByList.pages ? filtersByList.pages.map((page) => page.id) : [],
      projects: filtersByList.projects ? [...filtersByList.projects] : [],
      tags: [...(filtersByList.tags ?? [])],
    },
    page: filters.page,
    perPage: filters.perPage,
    emptyEmail: true,
    emptyTelephone: true,
  })

  const { data: showMetricsMessagePreviewByLeadIds } = useLoadMessageMetricsPreviewByLeadIdsQuery({
    filter: {
      status: 'visualized',
      platform: 'email',
    },
    leadIds: detailsLeadsList?.data?.map((lead) => lead.id) || [],
  })

  const rows = detailsLeadsList?.data?.map((lead) => {
    const leadMetric = showMetricsMessagePreviewByLeadIds?.[lead.id] || {}
    const emailRate = calculateRate(leadMetric?.email?.visualized?.rate)
    const whatsappRate = calculateRate(leadMetric?.whatsapp?.visualized?.rate)
    const telegramRate = calculateRate(leadMetric?.telegram?.visualized?.rate)
    const averageRate = Math.round((emailRate + whatsappRate + telegramRate) / 3)
    const tooltipData = [
      { label: t2.email, value: emailRate },
      { label: t2.whatsapp, value: whatsappRate },
      { label: t2.telegram, value: telegramRate },
    ]

    return [
      {
        item: (
          <div className="w-full min-w-[212px] max-w-[414px]">
            <p className="max-w-[300px] truncate font-medium text-black-base text-sm leading-[120%]">
              {lead.name}
            </p>
            <p className="max-w-[300px] truncate font-medium text-gray-500 text-sm leading-[150%]">
              {lead.email}
            </p>
          </div>
        ),
        className:
          'min-w-[580px] w-full border-[#EFF1F2] border-r-2 sm:sticky sm:mr-[2px] sm:rounded-r-[4px]',
      },
      {
        item: <p className="flex flex-nowrap truncate text-end">+ {lead.telephone}</p>,
        className: 'w-[180px] min-w-[180px] sm:rounded-l-[4px] pl-8',
      },
      {
        item: (
          <div className="flex flex-col gap-[2px]">
            <span className="font-inter font-normal text-[#1F2123] text-sm leading-tight">
              {dayToString(lead.createdAt)}
            </span>
            <span className="font-inter font-normal text-[#989EA4] text-xs leading-tight">
              {format(lead.createdAt, 'HH:mm:ss')}
            </span>
          </div>
        ),
        className: 'w-[180px] min-w-[180px]',
      },
      {
        item: <p className="truncate">{lead.projectName ? lead.projectName : t.notProject}</p>,
        className: 'w-[300px] min-w-[300px]',
      },
      {
        item: (
          <div className="w-full min-w-[212px]">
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
        className: 'w-[280px] min-w-[280px]',
      },
    ]
  })

  const rowLinks = detailsLeadsList?.data?.map((lead) => `/${orgSlug}/leads/${lead.id}`)

  const exportLeadsList = async () => {
    /**
     * Considerando apenas os filtros que estão na tela de Leads
     * - Projetos
     * - Tags
     * - Utm
     * - Range de datas
     *
     * @TODO rever a necessidade de passar os filtros que não estão na tela de Leads
     */

    const querystring = new URLSearchParams()

    if (filtersByList.projects) {
      for (const project of filtersByList.projects) {
        if (project) querystring.append('projects', project)
      }
    }

    if (filtersByList.tags) {
      for (const tag of filtersByList.tags) {
        if (tag) querystring.append('tags', tag)
      }
    }

    if (filtersByList?.dateRange?.from && filtersByList?.dateRange?.to) {
      querystring.append('dateRange[from]', filtersByList.dateRange.from.toString())
      querystring.append('dateRange[to]', filtersByList.dateRange.to.toString())
    }

    if (filtersByList.includes && filtersByList.includes.length > 0) {
      for (const include of filtersByList.includes) {
        if (include) querystring.append('includes', include)
      }
    }

    if (filtersByList.utm_term) {
      querystring.append('utm_term', filtersByList.utm_term)
    }

    window.open(
      `${import.meta.env.VITE_CRM_BASE_URL}/leads/csv?listIds=${listId}&${querystring.toString()}`,
      '_blank',
    )
  }

  const renderLoadingSkeleton = () => (
    <>
      <div className="flex flex-col gap-8">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Skeleton.Generic className="h-[140px] w-full rounded-xl">
            <Skeleton.Base className="h-full w-full rounded-xl" />
          </Skeleton.Generic>
          <Skeleton.Generic className="h-[140px] w-full rounded-xl">
            <Skeleton.Base className="h-full w-full rounded-xl" />
          </Skeleton.Generic>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <Skeleton.Generic className="h-[120px] w-full rounded-xl">
            <Skeleton.Base className="h-full w-full rounded-xl" />
          </Skeleton.Generic>
          <Skeleton.Generic className="h-[120px] w-full rounded-xl">
            <Skeleton.Base className="h-full w-full rounded-xl" />
          </Skeleton.Generic>
          <Skeleton.Generic className="h-[120px] w-full rounded-xl">
            <Skeleton.Base className="h-full w-full rounded-xl" />
          </Skeleton.Generic>
          <div className="flex flex-col gap-4">
            <Skeleton.Generic className="h-[55px] w-full rounded-xl">
              <Skeleton.Base className="h-full w-full rounded-xl" />
            </Skeleton.Generic>
            <Skeleton.Generic className="h-[55px] w-full rounded-xl">
              <Skeleton.Base className="h-full w-full rounded-xl" />
            </Skeleton.Generic>
          </div>
        </div>
      </div>
      <TableBoxShadow className="mt-2 rounded-2xl p-4">
        <div className="mb-4 flex w-full justify-end gap-x-4">
          <Skeleton.Button className="h-[40px] w-[120px] rounded-[4px]" />
        </div>
        <Skeleton.Table className="h-[480px] w-full rounded-[4px]" />
        <div className="mt-6 flex w-full justify-between">
          <Skeleton.Generic className="w-[100px]">
            <Skeleton.Base className="h-[32px] w-full rounded-[4px]" />
          </Skeleton.Generic>
          <Skeleton.Generic className="w-[200px]">
            <Skeleton.Base className="h-[32px] w-full rounded-[4px]" />
          </Skeleton.Generic>
        </div>
      </TableBoxShadow>
    </>
  )

  return (
    <>
      {isPending || isPendingShow ? (
        renderLoadingSkeleton()
      ) : (
        <>
          {rows && rows?.length > 0 && (
            <div className="flex flex-col gap-8">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <AnalyticsCard type="list" engagementType="multiple" />
                <AnalyticsCard type="utm" />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <AnalyticsCard type="hot" />
                <AnalyticsCard type="spam" />
                <AnalyticsCard type="cold" />
                <div className="flex flex-col gap-4">
                  <AnalyticsCard type="bounceRate" />
                  <AnalyticsCard type="hardBounce" />
                </div>
              </div>
            </div>
          )}
          <div className="rounded-2xl bg-transparent p-0 sm:p-4 sm:[background:_radial-gradient(67.98%_251.67%_at_51.89%_204.48%,_rgba(254,_255,_228,_1)_0%,_rgba(212,_255,_0,_0)_100%),_#EFF1F2]">
            <div className="flex w-full justify-end gap-x-4">
              <Button
                className="flex max-h-[40px] items-center gap-1"
                size="small"
                variant="outlined"
                onClick={exportLeadsList}
              >
                {t.exportCsv}
                <IconsAtom.Download
                  width={16}
                  height={16}
                  className="stroke-black-base transition-colors"
                />
              </Button>
            </div>
            {rows && rows?.length > 0 ? (
              <div className="flex flex-col gap-4">
                <Table rows={rows} rowLinks={rowLinks} />
                {detailsLeadsList && detailsLeadsList.data?.length > 0 && (
                  <PaginationStates
                    page={filters.page}
                    perPage={filters.perPage}
                    onChangePage={(page) => leadsFiltersActions.setPagination('page', page)}
                    onChangePerPage={(perPage) =>
                      leadsFiltersActions.setPagination('perPage', perPage)
                    }
                    limitPages={detailsLeadsList.meta.countPages}
                  />
                )}
              </div>
            ) : (
              <NotFound />
            )}
          </div>
          <ElevioModal category="Leads" />
        </>
      )}
    </>
  )
}
