'use client'

import {
  Skeleton,
} from '@clickmax/ui'
import { useFormatter, useTranslations } from 'next-intl'
import Table from '../Table'
import { useEffect } from 'react'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { useParams, useSearchParams } from 'next/navigation'

export default function Body () {
  const t = useTranslations('AffiliateDetails.Body')
  const { affiliateId } = useParams()
  const formatter = useFormatter()
  const query = useSearchParams()

  const { modal, affiliates: { getAffiliateSalesHistory: { data, firstLoading } } } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.affiliates.getAffiliateSalesHistory({
      id: query.get('projectId'),
      affiliateId,
    })
  }, [modal?.info])

  const rows = data?.transactions?.data
    .map(transaction => [
      {
        item: (
          <p className='text-sm font-medium text-black-base capitalize'>{transaction?.date}</p>
        ),
      },
      {
        item: (
          <div className='w-full min-w-[350px]'>
            <p className='text-sm font-medium text-black-base'>
              {transaction?.buyerName}
            </p>
            <p className='text-sm font-medium text-gray-500'>{transaction?.buyerEmail}</p>
          </div>
        ),
      },
      {
        item: (
          <p className='text-sm font-medium text-black-base capitalize'>{transaction?.status}</p>
        ),
      },
      {
        item: (
          <p className='text-sm font-medium text-black-base capitalize'>{transaction?.offerName}</p>
        ),
      },
      {
        item: (
          <p className='text-sm font-medium text-black-base'>{transaction?.utmSource}</p>
        ),
      },
      {
        item: <p className='text-sm font-medium text-black-base'>{formatter.number((transaction?.value / 100) || 0, {
          style: 'currency',
          currency: 'BRL',
        })}</p>,
      },
      {
        item: <p className='text-sm font-medium text-black-base'>{formatter.number((transaction?.netValue / 100) || 0, {
          style: 'currency',
          currency: 'BRL',
        })}</p>,
      }
    ])

  if (firstLoading) {
    return (
        <div className='flex justify-center items-center w-full h-screen'>
          <Skeleton />
        </div>
    )
  }

  return (
    <div className='w-full flex flex-col gap-8'>
      <div className='w-full flex justify-between items-center p-6'>
        <div className='flex flex-col gap-2'>
          <p className='text-2xl font-semibold text-black-base'>{t('affiliate')} {data?.projectAffiliationInfo?.affiliateName}</p>
          <span className='text-sm font-bold text-black-base flex gap-2'>{t('project')}<p className='font-medium'>{data?.projectAffiliationInfo?.projectName}</p></span>
        </div>
        <div className='flex gap-8'>
          <di className='flex flex-col gap-2'>
            <p className='text-sm font-medium text-black-base'>{t('salesTotal')}</p>
            <p className='text-2xl font-semibold text-black-base'>{data?.projectAffiliationInfo?.numberOfSales}</p>
          </di>
          <di className='flex flex-col gap-2'>
            <p className='text-sm font-medium text-black-base'>{t('totalSales')}</p>
            <p className='text-2xl font-semibold text-black-base'>{formatter.number(data?.projectAffiliationInfo?.totalSalesAmount / 100, {
              style: 'currency',
              currency: 'BRL',
            })}</p>
          </di>
          {/* <di className='flex flex-col gap-2'>
            <p className='text-sm font-medium text-black-base'>{t('commission')}</p>
            <p className='text-2xl font-semibold text-black-base'>10%</p>
          </di> */}
        </div>
      </div>
      <div className='cm-box h-auto px-0'>
        <div className='border-b pb-5 px-5'>
          <p className='text-lg font-semibold text-black-base'>{t('list')}</p>
        </div>
        {firstLoading
          ? (
            <Skeleton className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
            )
          : data?.transactions?.data && data?.transactions?.data.length > 0 &&
          (
            <Table rows={rows} />
          )
        }
      </div>
    </div>
  )
}
