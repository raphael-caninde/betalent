'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { useTranslations, useFormatter } from 'next-intl'
import { Drawers, Modals } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { StatusBadge } from '@/components/atoms'

export default function SummaryDrawer () {
  const t = useTranslations('Sales.Products.Summary')
  const format = useFormatter()

  const {
    modal: { id, info },
    sales: { showTransactionDrawer: { data } }
  } = useSnapshot(globalStore)
  const [liquidValue, setLiquidValue] = useState(0)
  const isTransaction = info?.type === 'subscription'
  const handleClose = () => modalActions.close()

  useEffect(() => {
    if (info?.id) {
      globalActions.sales.getTransactionDrawer(info.id, info.type)

      const totalCoproduction = data?.coproductions.reduce((acc, coproduction) => acc + coproduction.amount, 0)
      const totalAffiliate = data?.affiliation?.amount || 0

      setLiquidValue(data?.value - totalCoproduction - totalAffiliate - data?.clickmaxFee)
    }
  }, [info, data])

  return (
    <Sheet
      open={id === Drawers.SUMMARY_SALES}
      onOpenChange={handleClose}
    >
      <SheetContent className='flex flex-col h-full py-6 px-0'>
        <SheetHeader className='pl-6 pr-12'>
          <SheetTitle>
            <div className='w-full flex flex-col gap-7'>
              <p className='text-sm font-medium text-black-base'>{t('invoice')}</p>
              <p className='text-[22px] font-semibold text-black-base capitalize'>{data?.product}</p>
            </div>
          </SheetTitle>
        </SheetHeader>
        <div className='w-full flex flex-col gap-[14px] pl-6 p-12'>
          <a href={`/sales/${data?.id}?type=${info?.type}`}><Button variant='outlined' className='min-w-full' >{t('details')}</Button></a>
          {/* <Button variant='outlined' className='min-w-full' >{t('manual')}</Button> */}
          {
            data?.status !== 'canceled' && (
              <Button onClick={() => modalActions.open({ id: isTransaction ? Modals.CANCEL_SUBSCRIPTION : Modals.REFUND_SALE, info: { id: info?.id, name: data?.product } })} variant='outlined' className='min-w-full text-red-800' >{isTransaction ? t('cancelSubscription') : t('repayInvoice')}</Button>
            )
          }
        </div>
        <hr className='bg-gray-100 h-4' />
        <div className='pl-6 pr-12 py-8 flex flex-col gap-6'>
          <p className='text-[22px] font-semibold text-black-base'>{t('extract')}</p>
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-semibold text-black-base'>{t('status')}</p>
            <StatusBadge status={data?.status}>{t(`Status.${data?.status}`)}</StatusBadge>
          </div>
          <hr className='bg-gray-300' />
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-semibold text-black-base'>{t('sale')}</p>
            <p className='text-sm font-semibold text-black-base'>{format.number((data?.value / 100) || 0, {
              style: 'currency',
              currency: 'BRL',
            })}</p>
          </div>
          {
            data?.coproductions?.map((coproduction, index) => (
              <div className='w-full flex justify-between items-center' key={coproduction.email}>
                <p className='text-sm font-semibold text-black-base'>{t('coproduction')} - {`${coproduction.firstName} ${coproduction.lastName.length > 14 ? `${coproduction.lastName.substring(0, 14)}...` : coproduction.lastName}`}</p>
                <p className='text-sm font-semibold text-black-base'>-{format.number((coproduction?.amount / 100) || 0, {
                  style: 'currency',
                  currency: 'BRL',
                })}</p>
              </div>
            ))
          }
          {
            data?.affiliation
              ? (
              <div className='w-full flex justify-between items-center'>
                <p className='text-sm font-semibold text-black-base'>{t('affiliation')} - {`${data?.affiliation.firstName} ${data?.affiliation.lastName.length > 14 ? `${data?.affiliation.lastName.substring(0, 14)}...` : data?.affiliation.lastName}`}</p>
                <p className='text-sm font-semibold text-black-base'>-{format.number((data?.affiliation?.amount / 100) || 0, {
                  style: 'currency',
                  currency: 'BRL',
                })}</p>
              </div>
                )
              : (<></>)
          }
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-semibold text-black-base'>{t('rate')}</p>
            <p className='text-sm font-semibold text-black-base'>-{format.number((data?.clickmaxFee / 100) || 0, {
              style: 'currency',
              currency: 'BRL',
            })}</p>
          </div>
          <hr className='bg-gray-800 h-[1.2px]' />
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-semibold text-black-base'>{t('netValue')}</p>
            <p className='text-lg font-semibold text-success-ultra'>{format.number(liquidValue / 100, {
              style: 'currency',
              currency: 'BRL',
            })}</p>
          </div>
          {
            data?.installments > 1 && (
              <div className="flex w-full items-center justify-between">
                <p className="text-sm font-semibold text-black-base">{t('installmentPlan')}</p>
                <p className="text-sm font-semibold text-black-base">
                  {`${data?.installments} x ${format.number(data?.installmentValue / 100 || 0, {
                    style: 'currency',
                    currency: 'BRL',
                  })}`}
                </p>
              </div>
            )
          }
        </div>
        <hr className='bg-gray-100 h-4' />
        <div className='pl-6 pr-12 py-8 flex flex-col gap-6'>
          <p className='text-[22px] font-semibold text-black-base'>{t('detailsTitle')}</p>
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-semibold text-black-base'>{t('name')}</p>
            <p className='text-sm font-medium text-black-base'>{data?.buyer?.name}</p>
          </div>
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-semibold text-black-base'>{t('email')}</p>
            <p className='text-sm font-medium text-black-base'>{data?.buyer?.email}</p>
          </div>
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-semibold text-black-base'>{t('telephone')}</p>
            <p className='text-sm font-medium text-[#0000FF]'>+{data?.buyer?.telephone?.countryCode + data?.buyer?.telephone?.areaCode + data?.buyer?.telephone?.number}</p>
          </div>
        </div>
        <hr />
      </SheetContent>
    </Sheet>
  )
}
