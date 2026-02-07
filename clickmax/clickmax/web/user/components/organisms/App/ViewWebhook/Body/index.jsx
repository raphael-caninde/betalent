'use client'

import { Card } from '@/components/molecules'
import { Icons, Skeleton } from '@/components/atoms'
import { useSnapshot } from 'valtio'
import { useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useRouter } from '@/hooks'
import { modalActions } from '@/store/ducks/modal'
import { Modals } from '@/constants'
import { NotFound, Table } from '..'
import { useFormatter, useTranslations } from 'next-intl'
import buildPayload from '@/utils/buildPayload'
import { globalStore } from '@/store'
import { Badge } from '@clickmax/ui'
import { integrationActions } from '@/store/ducks/integration'

export default function Body () {
  const t = useTranslations('ViewsWebhook.Table')

  const { integrationId } = useParams()
  const { searchParams } = useRouter()
  const type = searchParams.get('type')

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })

  const {
    integration: { show, refetch },
    webhookFilters,
  } = useSnapshot(globalStore)

  useEffect(() => {
    const keys = ['column', 'order', 'status']

    integrationActions.show(
      buildPayload(keys, webhookFilters?.filters, {
        integrationId,
        type,
        page: webhookFilters.filters.page,
        perPage: webhookFilters.filters.perPage,
      })
    )
  }, [refetch, webhookFilters.filters.page, webhookFilters.filters.perPage])

  const rows = show.data?.map((integration) => {
    return [
      {
        item: (
          <div className="flex gap-3 items-end">
            <div className="w-full max-w-[268px] truncate flex">
              <p className="text-primary-800 text-left max-w-[200px] truncate">
                {integration.id}
              </p>
            </div>
            <Icons.LoupeBox
              onClick={() =>
                modalActions.open({ id: Modals.SHOW_WEBHOOK, info: integration })
              }
              className="stroke-primary-800 cursor-pointer"
              width={24}
              height={24}
            />
          </div>
        ),
      },
      {
        item: (
          <div className="flex gap-3 items-end">
            <div className="w-full max-w-[268px] truncate">
              <p className="text-text-darker text-sm font-medium max-w-[200px] truncate">
                {formatter.dateTime(new Date(integration.date), {
                  year: 'numeric',
                  month: 'numeric',
                  day: 'numeric',
                })}
              </p>
              <p className="text-text-darker text-left max-w-[200px]">
                {formatter.dateTime(new Date(integration.date), {
                  hour: 'numeric',
                  minute: 'numeric',
                })}
              </p>
            </div>
          </div>
        ),
      },
      {
        item: (() => {
          switch (integration.status) {
            case 'COMPLETED':
              return <Badge colorScheme="green">{t('connected')}</Badge>
            case 'PROCESSING':
              return <Badge colorScheme="blue">{t('connecting')}</Badge>
            case 'DELAYED':
              return <Badge colorScheme="gray">{t('notFount')}</Badge>
            default:
              return <Badge colorScheme="red">{t('failed')}</Badge>
          }
        })(),
      },
    ]
  })

  useEffect(() => {
    if (rows?.length === 0) {
      integrationActions.setCurrent('All')
    }
  }, [rows])

  return (
    <>
      {show.firstLoading
        ? (
        <Skeleton.WebhooksCards
          repeat={5}
          className="w-full h-[114px] max-w-[268px] rounded-[4px]"
        />
          )
        : (
        <div className="cards-container-cols-5">
          <Card title={t('all')} value={show.count.all} />
          <Card title={t('completed')} value={show.count.completed} />
          <Card title={t('connecting')} value={show.count.processing} />
          <Card title={t('disconnected')} value={show.count.failed} />
          <Card title={t('notFount')} value={show.count.delayed} />
        </div>
          )}
      {show.firstLoading
        ? (
        <Skeleton.Table className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
          )
        : (
        <>
          {show.data && show.data.length > 0
            ? (
            <Table rows={rows} />
              )
            : (
            <NotFound />
              )}
        </>
          )}
    </>
  )
}
