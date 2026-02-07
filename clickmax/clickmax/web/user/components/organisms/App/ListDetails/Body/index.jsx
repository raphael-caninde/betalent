'use client'

import { TooltipContent, EngagementProgressBar, Icons as IconsAtom, Skeleton, TooltipIcon } from '@/components/atoms'
import { ElevioModal, HelpUtmModal, OrganizeGraphicsDrawer, UTMDetailsDrawer } from '@/components/molecules'
import AnalyticsCard from '@/components/molecules/AnalyticsCard'
import { Drawers, ElevioCategories } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { leadsActions } from '@/store/ducks/leads'
import { modalActions } from '@/store/ducks/modal'
import { Button, Icons } from '@clickmax/ui'
import { cloneDeep } from 'lodash'
import { useFormatter, useTranslations } from 'next-intl'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import { NotFound } from '..'
import Table from '../Table'
import { calculateRate } from '@/utils/calculateRate'

export default function Body () {
  const t = useTranslations('ListDetails.Body')
  const t2 = useTranslations('Leads.Analytics')
  const { listId } = useParams()

  const [filtersByList, setFiltersByList] = useState(null)
  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const {
    leads: { detailsLeadsList, showMetricsMessagePreviewByLeadIds },
    leadsFilters,
    lists,
  } = useSnapshot(globalStore)

  const fetchList = async () => {
    const { isSuccess, response } = await globalActions.lists.show(listId)

    const projectIds = response?.filter?.projects.map(project => project.id) || []
    const tagIds = response?.filter?.tags.map(tag => tag.id) || []

    const filtersList = {
      ...response?.filter,
      projects: projectIds,
      tags: tagIds,
    }

    setFiltersByList(filtersList)

    if (isSuccess) {
      leadsActions.searchDetailsList(
        {
          filter: filtersList,
          page: leadsFilters.filters.page,
          perPage: leadsFilters.filters.perPage,
          emptyEmail: true,
          emptyTelephone: true
        }
      )
    }
  }

  useEffect(() => {
    fetchList()
  }, [listId])

  useEffect(() => {
    globalActions.leads.getUtmMetricsByListId({ listId })
    globalActions.leads.showMetricsMessageByListId({ status: 'visualized', platform: 'email', listIds: [listId] })
    globalActions.leads.showLastOpenedMessagesByListIds({ platform: 'email', listIds: [listId] })
    globalActions.leads.showMetricsMessagePreviewByLeadIds({ status: 'visualized', platform: 'email', leadIds: detailsLeadsList?.data?.map(lead => lead.id) })
  }, [listId, detailsLeadsList?.data])

  useEffect(() => {
    if (filtersByList) {
      leadsActions.searchDetailsList(
        {
          filter: filtersByList,
          page: leadsFilters.filters.page,
          perPage: leadsFilters.filters.perPage,
          emptyEmail: true,
          emptyTelephone: true
        }
      )
    }
  }, [leadsFilters.filters.page, leadsFilters.filters.perPage])

  const rows = cloneDeep(detailsLeadsList?.data)?.map((lead) => {
    const leadMetric = showMetricsMessagePreviewByLeadIds?.data?.[lead.id] || {}
    const emailRate = calculateRate(leadMetric?.email?.visualized?.rate)
    const whatsappRate = calculateRate(leadMetric?.whatsapp?.visualized?.rate)
    const telegramRate = calculateRate(leadMetric?.telegram?.visualized?.rate)
    const averageRate = Math.round((emailRate + whatsappRate + telegramRate) / 3)
    const tooltipData = [{ label: t2('email'), value: emailRate }, { label: t2('whatsapp'), value: whatsappRate }, { label: t2('telegram'), value: telegramRate }]
    return [
      {
        item: (
        <div className="w-full min-w-[212px] max-w-[414px]">
          <p className="text-black-base text-sm font-medium leading-[120%] max-w-[300px] truncate">
            {lead.name}
          </p>
          <p className="text-gray-500 text-sm font-medium leading-[150%] max-w-[300px] truncate">
            {lead.email}
          </p>
        </div>
        ),
      },
      {
        item: (
        <div className="flex w-full min-w-[166px]">
          <p className="flex flex-nowrap text-end max-w-[166px] truncate">{lead.telephone}</p>
        </div>
        )
      },
      {
        item: (
        <p>
          {formatter.dateTime(new Date(lead.createdAt), {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
          })}
        </p>
        ),
      },
      // {
      //   item: (
      //     <div className="flex w-full min-w-[227px]">
      //     <div className="flex gap-2 items-center min-w-[227px] flex-wrap">
      //       {lead?.tags && lead?.tags.length > 0
      //         ? lead?.tags.slice(0, 6).map(tag => (
      //         <div key={tag.id} className='flex items-center justify-center px-3 py-1 rounded-full' style={{ backgroundColor: `#${tag.color}` }}>
      //           <p className='text-white text-[9px] font-manrope leading-[10.8px] whitespace-nowrap max-w-[200px] truncate'>{tag.name.toUpperCase()}</p>
      //         </div>
      //         ))
      //         : <p>{t('notTags')}</p>}
      //        {lead?.tags && lead?.tags.length > 6 && (
      //         <Tooltip
      //           message={lead?.tags?.slice(6).map(tag => tag.name).join(', ')}
      //           side='bottom'
      //         >
      //           <div className='flex items-start justify-start rounded-full px-2 py-1 border border-[#D7DDE6] self-end'>
      //             <p className='text-black text-[9px] font-manrope leading-[10.8px]'>
      //               +{lead?.tags?.length - 6}
      //             </p>
      //           </div>
      //         </Tooltip>

      //        )}
      //     </div>
      //   </div>
      //   )
      // },
      {
        item: (
        <div className="flex w-full min-w-[176px]">
          <p className='max-w-[300px] truncate'>{lead.projectName ? lead.projectName : t('notProject')}</p>
        </div>
        ),
      },
      {
        item: (
        <div className="min-w-[212px] w-full">
           <TooltipContent content={
            <div className="flex flex-col gap-2">
              {tooltipData?.map((item, index) => (
                <div key={index} className="flex gap-2">
                  <p className="text-[12px] font-semibold text-gray-500">{item.label}:</p>
                  <p className="text-[12px] text-black-base">{item.value ? `${item.value}%` : '-'}</p>
                </div>
              ))}
              <div className="flex gap-2">
                <p className="text-[12px] font-semibold text-[#1B0570]">{t2('Tooltip.average')}:</p>
                <p className="text-[12px] text-black-base">{averageRate ? `${averageRate}%` : '-'}</p>
              </div>
            </div>}>
            <div className='w-full'>
             <EngagementProgressBar value={averageRate} className="max-w-[140px]" />
            </div>
        </TooltipContent>
        </div>
        ),
      },
    ]
  })

  const options = detailsLeadsList?.data?.map((lead) => {
    const settingsOption = {
      icon: (
        <TooltipIcon title={t('details')}>
          <Icons.EyeVisible
            height={18}
            width={18}
            className="stroke-primary-800 pointer-events-none"
          />
        </TooltipIcon>
      ),
      name: t('details'),
      link: `/leads/${lead.id}/history`,
    }

    return [
      settingsOption,
    ].filter(Boolean)
  })

  return (
    <>
      {rows?.length > 0 && (
        <>
          <div className="flex justify-end mr-5">
            <Button
              variant="outlined"
              className="flex items-center gap-1 max-h-[40px] pr-5"
              onClick={() =>
                modalActions.open({ id: Drawers.ORGANIZE_GRAPHICS })
              }
            >
              <IconsAtom.Graphic
                width={20}
                height={20}
                className="transition-colors stroke-black-base"
              />
              Gráficos
            </Button>
          </div>
          <div className="flex gap-5 mt-[10px] flex-wrap">
            {lists?.filters?.graphicsColumns?.map(type =>
              type === 'bounces'
                ? (
                <div key={type} className="flex flex-col gap-4">
                  <AnalyticsCard type="bounceRate" />
                  <AnalyticsCard type="hardBounce" />
                </div>
                  )
                : (
                <AnalyticsCard key={type} type={type} />
                  )
            )}
          </div>
          <div className="bg-white mt-[60px] px-6">
            <div className="w-full flex justify-between py-5">
              <div className="w-full flex justify-between">
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    <p className="text-black-base text-lg leading-[120%] font-semibold">
                      {t('leads')}
                    </p>
                    <div className="text-gray-700 items-center text-center text-xs px-[6px] leading-[150%] mr-4 border border-gray-300 rounded-md">
                      {detailsLeadsList?.meta?.itens
                        ? (
                        <p>
                          {detailsLeadsList?.meta?.itens}{' '}
                          {detailsLeadsList?.meta?.itens > 1
                            ? t('selectLeads2')
                            : t('selectLeads')}
                        </p>
                          )
                        : (
                        <p>{t('emptySelectLeads2')}</p>
                          )}
                    </div>
                  </div>
                </div>
                <div className="flex gap-x-[22px]">
                  <a
                    href={`${process.env.NEXT_PUBLIC_CLICKMAX_CRM_URI}/leads/csv?listIds=${listId}`}
                    download="Clickmax_Leads.csv"
                    className="flex items-center gap-2 text-primary-700 text-sm leading-[120%] -tracking-[0.07px]"
                  >
                    <Icons.Export
                      width={24}
                      height={24}
                      className="transition-colors stroke-primary-700"
                    />
                    {t('exportCsv')}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {detailsLeadsList.firstLoading || lists.show.firstLoading
        ? (
        <>
          <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-[90px]" />
        </>
          )
        : rows?.length > 0
          ? (
        <div>
          <Table rows={rows} options={options} />
        </div>
            )
          : (
        <NotFound />
            )}

      {rows?.length > 0 && (
        <ElevioModal category="Leads" categoryId={ElevioCategories.LEADS} />
      )}

      <OrganizeGraphicsDrawer />
      <UTMDetailsDrawer />
      <HelpUtmModal />
    </>
  )
}
