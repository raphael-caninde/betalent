'use client'

import { Button, EmptyBox, Skeleton } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import Table from './Table'
import { useEffect } from 'react'
import { Drawers, Modals } from '@/constants'
import AcceptAffilateModal from './AcceptAffilateModal'
import RejectAffilateModal from './RejectAffilateModal'
import { modalActions } from '@/store/ducks/modal'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import ViewDetailsDrawer from './ViewDetailsDrawer'

export default function Body () {
  const t = useTranslations('AffiliatesRequests')
  const { marketplace } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.marketplace.listAllRequests()
  }, [marketplace.refetch])

  const rows = marketplace.listAllRequests.data?.map(affiliate => [
    {
      item: (
        <div className='w-full min-w-[350px]'>
          <p className='text-sm font-medium text-black-base'>
            {affiliate?.affiliateName}
          </p>
          <p className='text-sm font-medium text-gray-500'>{affiliate?.email}</p>
        </div>
      ),
    },
    {
      item: (
        <p className='text-sm font-medium text-black-base capitalize'>{affiliate?.projectName}</p>
      ),
    },
    {
      item: (
        <p className='text-sm font-medium text-black-base'>{affiliate?.commission}%</p>
      ),
    },
    {
      item: <p className='text-sm font-medium text-black-base'>{affiliate?.date}</p>,
    },
    {
      item: <div className='flex gap-3 items-center'>
        <span className='text-xs font-semibold text-primary-700 cursor-pointer min-w-max' onClick={() => modalActions.open({ id: Drawers.VIEW_DETAILS, info: { affiliate } })}>{t('viewDetails')}</span>
        <Button className='min-w-[88px]' variant='outlined' onClick={() => modalActions.open({ id: Modals.REJECT_AFFILIATE, info: { affiliate } })}>{t('reject')}</Button>
        <Button className='min-w-[100px]' onClick={() => modalActions.open({ id: Modals.ACCEPT_AFFILIATE, info: { affiliate } })}>{t('accept')}</Button>
      </div>,
    },
  ])

  return (
    <div className='w-full flex flex-col gap-8'>
      <p className='text-3xl font-semibold text-black-base p-6'>{`${t('youGot')} ${rows?.length || 0} ${t('newAffiliatesRequest')}`}</p>
      <div className='cm-box h-auto px-0'>
        <div className='border-b pb-5 px-5'>
          <p className='text-lg font-semibold text-black-base'>{t('affiliatesRequest')}</p>
        </div>
        {marketplace.listAllRequests.firstLoading
          ? (
            <Skeleton className="w-full h-[600px] max-w-[1436px] rounded-[4px] mt-8" />
            )
          : marketplace.listAllRequests.data && marketplace.listAllRequests.data.length > 0
            ? (
              <Table rows={rows} />
              )
            : (
              <EmptyBox.Box
                title={t('empty')}
              />
              )
        }
        <RejectAffilateModal />
        <AcceptAffilateModal />
        <ViewDetailsDrawer />
      </div>
    </div>
  )
}
