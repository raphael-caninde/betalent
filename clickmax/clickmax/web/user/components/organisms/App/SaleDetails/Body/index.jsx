'use client'

import { useTranslations, useFormatter } from 'next-intl'
import { Button, Skeleton } from '@clickmax/ui'
import { globalActions, globalStore } from '@/store'
import { useEffect, useState } from 'react'
import { useParams, useSearchParams } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { modalActions } from '@/store/ducks/modal'
import { Modals } from '@/constants'
import RefundModal from '../../Sales/Products/RefundModal'

import CancelSubscriptionModal from '../../Sales/Products/CancelSubscriptionModal'
import { StatusBadge } from '@/components/atoms'
import { salesActions } from '@/store/ducks/sales'
import buildPayload from '@/utils/buildPayload'
import Table from '../../Sales/Products/Table'
import SummaryDrawer from '../../Sales/Products/SummaryDrawer'

export default function Body () {
  const t = useTranslations('SaleDetails.Body')

  const format = useFormatter()

  const formatter = useFormatter({
    format: 'dd/MM/yyyy',
  })
  const { saleId } = useParams()
  const searchParams = useSearchParams()
  const typeParams = searchParams.get('type')
  const [liquidValue, setLiquidValue] = useState(0)
  const {
    sales: { showTransaction },
    salesFilters,
  } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.sales.getTransaction(saleId, typeParams)
    if (typeParams === 'subscription') {
      salesActions.getDashboardList({ range: 'all', subscriptionId: saleId, table: 'subscriptionTransactions', ...buildPayload([], salesFilters.filters, { page: salesFilters.filters.page, perPage: salesFilters.filters.perPage }) })
    }
    const totalCoproduction = showTransaction.data?.coproductions.reduce((acc, coproduction) => acc + coproduction.amount, 0)
    const totalAffiliate = showTransaction.data?.affiliation?.amount || 0

    setLiquidValue(showTransaction.data?.value - totalCoproduction - totalAffiliate - showTransaction.data?.clickmaxFee)
  }, [saleId, showTransaction])

  if (showTransaction.firstLoading) {
    return (
      <div className="w-full flex flex-wrap gap-y-6 gap-x-4">
        <Skeleton className="w-full h-[136px] rounded-[4px]" />
        <Skeleton className="w-full max-w-[411px] h-[258px] rounded-[4px]" />
        <Skeleton className="w-full max-w-[840px] h-[258px] rounded-[4px]" />
        <Skeleton className="w-full max-w-[843px] h-[292px] rounded-[4px]" />
        <Skeleton className="w-full max-w-[411px] h-[292px] rounded-[4px]" />
      </div>
    )
  }

  return (
    <div className='w-full flex flex-wrap gap-y-6 gap-x-4'>
      <div className='w-full flex justify-between items-start cm-box pb-12'>
        <div className='flex flex-col gap-4'>
          <p className='text-sm font-semibold text-black-base'>{t('invoiceItems')}</p>
          <p className='text-lg font-semibold text-black-base capitalize'>{showTransaction.data?.orderBumps?.length
            ? `${showTransaction.data?.product} + ${showTransaction.data?.orderBumps.join(' + ')}`
            : showTransaction.data?.product}, {format.number((showTransaction.data?.value / 100) || 0, {
              style: 'currency',
              currency: 'BRL',
            })}</p>
        </div>
        <div className='flex gap-5'>
          <Button variant='outlined' className='min-w-[252px]'>{t('manualDelivery')}</Button>
          {
            showTransaction.data?.status !== 'canceled' && (

              <Button onClick={() => modalActions.open({ id: typeParams === 'subscription' ? Modals.CANCEL_SUBSCRIPTION : Modals.REFUND_SALE, info: { id: showTransaction.data?.id, name: showTransaction.data?.product } })} variant='outlined' className='min-w-[252px] text-red-800'>{typeParams === 'subscription' ? t('cancelSubscription') : t('refundInvoice')}</Button>
            )}
        </div>
      </div>

      <div className='w-full max-w-[411px] min-h-[258px] cm-box'>
        <p className='text-lg font-semibold text-black-base pb-10'>{t('extract')}</p>
        <div className='w-full flex flex-col gap-6'>
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-medium text-black-base'>{t('sale')}</p>
            <p className='text-sm font-medium text-black-base'>{format.number((showTransaction.data?.value / 100) || 0, {
              style: 'currency',
              currency: 'BRL',
            })}</p>
          </div>
          {
            showTransaction.data?.coproductions?.map((coproduction, index) => (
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
            showTransaction.data?.affiliation
              ? (
              <div className='w-full flex justify-between items-center'>
                <p className='text-sm font-semibold text-black-base'>{t('affiliation')} - {`${showTransaction.data?.affiliation.firstName} ${showTransaction.data?.affiliation.lastName.length > 14 ? `${showTransaction.data?.affiliation.lastName.substring(0, 14)}...` : showTransaction.data?.affiliation.lastName}`}</p>
                <p className='text-sm font-semibold text-black-base'>-{format.number((showTransaction.data?.affiliation?.amount / 100) || 0, {
                  style: 'currency',
                  currency: 'BRL',
                })}</p>
              </div>
                )
              : (<></>)
          }
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-medium text-black-base'>{t('rate')}</p>
            <p className='text-sm font-medium text-black-base'>-{format.number((showTransaction.data?.clickmaxFee / 100) || 0, {
              style: 'currency',
              currency: 'BRL',
            })}</p>
          </div>
          <hr className='h-0.5 bg-gray-900' />
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-semibold text-black-base'>{t('netValue')}</p>
            <p className='text-sm font-semibold text-[#3A9020]'>{format.number(liquidValue / 100, {
              style: 'currency',
              currency: 'BRL',
            })}</p>
          </div>
        </div>
      </div>

      <div className='w-full max-w-[840px] cm-box'>
        <p className='text-lg font-semibold text-black-base pb-10'>{t('payment')}</p>
        <div className='w-full flex gap-14'>
          <div className='w-full flex flex-col gap-5'>
            <div className='w-full flex justify-between items-center'>
              <p className='text-sm font-medium text-black-base'>{t('type')}</p>
              <p className='text-sm font-medium text-black-base capitalize'>{t(showTransaction.data?.type)}</p>
            </div>
            {
              showTransaction.data?.installments && (
                <div className="w-full flex justify-between items-center">
                  <p className="text-sm font-medium text-black-base">
                    {t('invoice')}
                  </p>
                  <p className="text-sm font-semibold text-black-base">{`${
                    showTransaction.data?.installments
                  } x ${format.number(
                    showTransaction.data?.installmentValue / 100 || 0,
                    {
                      style: 'currency',
                      currency: 'BRL',
                    }
                  )}`}</p>
                </div>
              )
            }
            <hr />
            <div className='w-full flex justify-between items-center'>
              <p className='text-sm font-medium text-black-base'>{t('status')}</p>
              <StatusBadge status={showTransaction.data?.status}>{t(`Status.${showTransaction.data?.status}`)}</StatusBadge>
            </div>
          </div>
          <div className='w-full flex flex-col gap-5'>
            {
              showTransaction.data?.history?.map((payment, index) => (
                <div key={index} className='w-full flex justify-between items-center'>
                  <div className='flex items-center gap-3'>
                    <div className='w-3 h-3 bg-[#3A9020] rounded-full relative'>
                      {
                        index !== 0 && (
                          <div className="absolute w-[1px] h-[256%] -top-[29px] bg-[#3A9020] left-[6px]"></div>
                        )
                      }
                    </div>
                    <p className='text-sm font-medium text-black-base'>{t(`Status.${payment.status}`)}</p>
                  </div>
                  <p className='text-sm font-medium text-black-base'>{formatter.dateTime(new Date(payment.createdAt), {
                    day: 'numeric',
                    month: 'numeric',
                    year: 'numeric',
                    hour: 'numeric',
                    minute: 'numeric',
                    second: 'numeric',
                  })}</p>
                </div>
              ))
            }
          </div>
        </div>
      </div>

      <div className='w-full max-w-[843px] pb-[45px] cm-box'>
        <p className='text-lg font-semibold text-black-base pb-10'>{t('data')}</p>
        <div className='w-full flex gap-16'>
          <div className='w-full flex flex-col gap-3'>
            <div className='w-full flex justify-between items-center'>
              <p className='text-sm font-medium text-black-base'>{t('name')}</p>
              <p className='text-sm font-medium text-black-base'>{showTransaction.data?.buyer?.name}</p>
            </div>
            <hr />
            <div className='w-full flex justify-between items-center'>
              <p className='text-sm font-medium text-black-base'>{t('cpf')}</p>
              <p className='text-sm font-medium text-black-base'>{showTransaction.data?.buyer?.document.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}</p>
            </div>
            <hr />
            <div className='w-full flex justify-between items-center'>
              <p className='text-sm font-medium text-black-base'>{t('email')}</p>
              <p className='text-sm font-medium text-black-base'>{showTransaction.data?.buyer?.email}</p>
            </div>
            <hr />
            <div className='w-full flex justify-between items-center'>
              <p className='text-sm font-medium text-black-base'>{t('telephone')}</p>
              <p className='text-sm font-medium text-black-base'>{`+${showTransaction.data?.buyer?.telephone?.countryCode} (${showTransaction.data?.buyer?.telephone?.areaCode}) ${showTransaction.data?.buyer?.telephone?.number}`}</p>
            </div>
          </div>
          <div className='w-full flex flex-col gap-3 rounded-2xl bg-[#F9FAFB] p-6'>
            <div className='w-full flex flex-col gap-3'>
              <p className='text-sm font-medium text-black-base'>{t('zipCode')}: {showTransaction.data?.buyer?.address?.zipCode.replace(/(\d{5})(\d{3})/, '$1-$2')}</p>
              <p className='text-sm font-medium text-black-base'>R. {showTransaction.data?.buyer?.address?.street}</p>
              <p className='text-sm font-medium text-black-base'>{showTransaction.data?.buyer?.address?.city}, {showTransaction.data?.buyer?.address?.state}, {showTransaction.data?.buyer?.address?.country}</p>
            </div>
          </div>
        </div>
      </div>

      <div className='w-full max-w-[411px] cm-box'>
        <p className='text-lg font-semibold text-black-base pb-4'>{t('tracking')}</p>
        <div className='w-full flex flex-col gap-3'>
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-medium text-black-base'>Source</p>
            <p className='text-sm font-medium text-black-base'>{showTransaction.data?.utm?.source}</p>
          </div>
          <hr />
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-medium text-black-base'>Campaign</p>
            <p className='text-sm font-medium text-black-base'>{showTransaction.data?.utm?.campaign}</p>
          </div>
          <hr />
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-medium text-black-base'>Media</p>
            <p className='text-sm font-medium text-black-base'>{showTransaction.data?.utm?.medium}</p>
          </div>
          <hr />
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-medium text-black-base'>Content</p>
            <p className='text-sm font-medium text-black-base'>{showTransaction.data?.utm?.content}</p>
          </div>
          <hr />
          <div className='w-full flex justify-between items-center'>
            <p className='text-sm font-medium text-black-base'>Tracker</p>
            <p className='text-sm font-medium text-black-base'>{showTransaction.data?.utm?.term}</p>
          </div>
        </div>
      </div>
      {typeParams === 'subscription' && (
        <div className='w-full cm-box'>
          <Table />
        </div>
      )}
      <RefundModal/>
      <SummaryDrawer />
      <CancelSubscriptionModal />

    </div>
  )
}
