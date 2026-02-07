'use client'

import { TooltipContent, EngagementProgressBar, Skeleton, TooltipIcon } from '@/components/atoms'
import LocalIcons from '@/components/atoms/Icons'
import { AnalyticsCard, CreateListDrawer, EditListDrawer, ElevioModal } from '@/components/molecules'
import { Drawers, ElevioCategories, Modals } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { listsActions } from '@/store/ducks/lists'
import { modalActions } from '@/store/ducks/modal'
import { Button, Icons } from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import { useEffect } from 'react'
import { useSnapshot } from 'valtio'
import { NotFound } from '..'
import Table from '../Table'
import { calculateRate } from '@/utils/calculateRate'
import MessagesFromListDrawer from '../MessagesFromListDrawer'

export default function Body () {
  const t = useTranslations('Lists.Body')
  const t2 = useTranslations('Leads.Analytics')

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const {
    lists: { listAll, pagination, refetch },
    leads: { showMetricsMessagePreviewByListIds },
  } = useSnapshot(globalStore)

  useEffect(() => {
    if (refetch) {
      listsActions.listAll(pagination)
      globalActions.leadsDrawerFilters.reset()
    }
  }, [refetch])

  useEffect(() => {
    globalActions.leads.resetDetailsLeadsList()
    globalActions.lists.resetPagination()
    globalActions.lists.resetShowList()
  }, [])

  useEffect(() => {
    if (listAll?.data?.length > 0) {
      const listIds = listAll?.data?.map(list => list.id)
      globalActions.leads.showMetricsMessageByListId({ status: 'visualized', platform: 'email', listIds })
      globalActions.leads.showLastOpenedMessagesByListIds({ platform: 'email', listIds })
      globalActions.leads.showMetricsMessagePreviewByListIds({ status: 'visualized', platform: 'email', listIds })
    }
  }, [listAll?.data])

  const rows = listAll?.data?.map((list) => {
    const listMetrics = showMetricsMessagePreviewByListIds?.data?.[list.id] || {}
    const emailRate = calculateRate(listMetrics.email?.visualized?.rate)
    const whatsappRate = calculateRate(listMetrics.whatsapp?.visualized?.rate)
    const telegramRate = calculateRate(listMetrics.telegram?.visualized?.rate)

    const averageRate = Math.round((emailRate + whatsappRate + telegramRate) / 3)
    const tooltipData = [{ label: t2('email'), value: emailRate }, { label: t2('whatsapp'), value: whatsappRate }, { label: t2('telegram'), value: telegramRate }]

    return [
      {
        item: (
        <div className="w-full min-w-[212px]">
          <p className="text-text-darker text-sm font-medium max-w-[300px] truncate">
            {list.name}
          </p>
        </div>
        ),
      },
      {
        item: <p className="min-w-[212px]">{list.leadsCount ? list.leadsCount : 0}</p>,
      },
      {
        item: (
        <p className="min-w-[212px]">
          {formatter.dateTime(new Date(list.createdAt), {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
          })}
        </p>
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

  const options = listAll?.data?.map((list) => {
    const duplicateOption = {
      icon: (
        <TooltipIcon title={t('duplicate')}>
          <Icons.Copy
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
          />
        </TooltipIcon>
      ),
      name: t('duplicate'),
      payload: {
        id: Modals.DUPLICATE_LIST,
        info: {
          name: list.name,
          id: list.id,
        },
      },
    }

    const editOption = {
      icon: (
        <TooltipIcon title={t('edit')}>
          <Icons.Edit
            width={20}
            height={20}
            className="stroke-primary-800 pointer-events-none"
          />
        </TooltipIcon>
      ),
      name: 'Editor',
      payload: {
        id: Drawers.EDIT_LIST,
        info: {
          id: list.id,
        },
      },

    }

    const detailsOption = {
      icon: (
        <TooltipIcon title={t('details')}>
          <Icons.EyeVisible
            width={20}
            height={20}
            className="stroke-primary-800 pointer-events-none"
          />
        </TooltipIcon>
      ),
      name: t('details'),
      link: `/leads/lists/${list.id}/details`,
    }

    const deleteOption = {
      icon: (
        <TooltipIcon title={t('delete')}>
          <Icons.Delete
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
          />
        </TooltipIcon>
      ),
      name: t('delete'),
      payload: {
        id: Modals.DELETE_LIST,
        info: {
          listName: list.name,
          id: list.id,
        },
      },
      divide: true,
    }

    const createMessageOption = {
      icon: (
        <TooltipIcon title={t('createMessage')}>
          <LocalIcons.SupportChat
            className="stroke-primary-800 pointer-events-none"
            width={20}
            height={20}
          />
        </TooltipIcon>
      ),
      name: t('createMessage'),
      payload: {
        id: Drawers.MESSAGE_FROM_LIST,
        info: {
          id: list.id,
          name: list.name,
          type: 'single'
        }
      },
    }

    const createWorkflowOption = {
      icon: (
        <TooltipIcon title={t('createWorkflow')}>
          <LocalIcons.Automations
            stroke='currentColor'
            className="text-primary-800 pointer-events-none"
            width={20}
            height={20}
          />
        </TooltipIcon>
      ),
      name: t('createWorkflow'),
      payload: {
        id: Drawers.MESSAGE_FROM_LIST,
        info: {
          id: list.id,
          name: list.name,
          type: 'automation'
        }
      },
    }

    return [
      duplicateOption,
      editOption,
      detailsOption,
      createMessageOption,
      createWorkflowOption,
      deleteOption,
    ].filter(Boolean)
  })

  return (
    <>
  <div className='flex flex-col w-full'>
   <div className="pt-4 flex flex-col gap-4">
      {
        listAll?.data?.length > 0 && (
        <div className="flex gap-5">
          <AnalyticsCard type="list" engagementType="multiple" />
          <AnalyticsCard type="hot" />
       <div className="flex flex-col gap-4">
            <AnalyticsCard type="bounceRate" />
            <AnalyticsCard type="hardBounce" />
          </div>
          <AnalyticsCard type="spam" />
       </div>
        )
      }
    </div>
    </div>
      {/* será usado quando analytics for implementado */}
      {/* {!rows
        ? (
          <Skeleton.Cards
            repeat={3}
            className="w-full h-[118px] max-w-[462px] rounded-[4px]"
          />
          )
        : (
          <div className='cards-container-cols-3'>
            <Box.Root
              data-cm-component='statistics-box'
              className='flex h-[168px] flex-col py-8'
            >
              <Box.Title className='mb-[26px] leading-none'>{t('highEngagement')}</Box.Title>
              <StatisticsBox.Value>{500}</StatisticsBox.Value>
              <Box.BodyText className='mt-2 leading-none text-gray-500 font-medium text-xs'>{t('lastDays')}</Box.BodyText>
            </Box.Root>
            <Box.Root
              data-cm-component='statistics-box'
              className='flex h-[168px] flex-col py-8'
            >
              <Box.Title className='mb-[26px] leading-none'>{t('mediumEngagement')}</Box.Title>
              <StatisticsBox.Value>{340}</StatisticsBox.Value>
              <Box.BodyText className='mt-2 leading-none text-gray-500 font-medium text-xs'>{t('lastDays')}</Box.BodyText>
            </Box.Root>
            <Box.Root
              data-cm-component='statistics-box'
              className='flex h-[168px] flex-col py-8'
            >
              <Box.Title className='mb-[26px] leading-none'>{t('lowEngagement')}</Box.Title>
              <StatisticsBox.Value>{200}</StatisticsBox.Value>
              <Box.BodyText className='mt-2 leading-none text-gray-500 font-medium text-xs'>{t('lastDays')}</Box.BodyText>
            </Box.Root>
          </div>
          )} */}

      {listAll?.firstLoading
        ? (
          <>
            <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
          </>
          )
        : listAll?.data?.length > 0
          ? (
            <div className="mt-8 rounded-xl">
              <div className='w-full flex items-center justify-between py-5 px-6 bg-white border-b border-gray-200'>
                <p className='text-lg flex items-center font-semibold text-black-base leading-none'>
                  {t('createdLists')}
                  <span className='text-xs font-medium text-black-base ml-2 px-[6px] py-[2px] rounded-md border border-gray-200'>
                    {rows?.length}{' '}{rows?.length > 1 ? t('selectLists') : t('selectLists2')}
                  </span>
                </p>
                <Button className='min-w-[156px] text-sm leading-[120%] h-[40px]' onClick={() => {
                  modalActions.open({ id: Drawers.CREATE_LISTS })
                }}>
                    {t('newList')}
                </Button>
              </div>
              {/* Será adicionado */}
              {/* <div className='w-full flex justify-end py-5 px-6 bg-white border-y border-gray-200'>
                <div className="max-w-[400px] w-full flex gap-2 border border-gray-400 rounded-[32px] py-[10px] px-[14px]">
                  <Input.Adornment className="rounded-r-none rounded-l-[32px] border-none p-0 bg-white">
                    <Icons.Search width={20} height={20} />
                  </Input.Adornment>
                  <Input.Field
                    className="rounded-l-none shadow-none ring-0 p-0"
                    placeholder={t('search')}
                    id="url"
                  />
                </div>
              </div> */}
              <Table rows={rows} options={options} />
            </div>
            )
          : (
            <NotFound />
            )}

      {rows?.length > 0 && (
        <ElevioModal category="Leads" categoryId={ElevioCategories.LEADS} />
      )}
      <CreateListDrawer/>
      <EditListDrawer />
      <MessagesFromListDrawer />
    </>
  )
}
