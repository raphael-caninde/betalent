'use client'

import { StatusBadge, Tooltip } from '@/components/atoms'
import { Button, Icons, Skeleton } from '@clickmax/ui'
import { useTranslations, useFormatter } from 'next-intl'
import Table from './Table'
import { Drawers, banks } from '@/constants'
import { useEffect, useState } from 'react'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { sellerActions } from '@/store/ducks/seller'
import buildPayload from '@/utils/buildPayload'
import { salesActions } from '@/store/ducks/sales'
import { modalActions } from '@/store/ducks/modal'
import WithDrawDrawer from './WithDrawDrawer'
import RefundModal from './RefundModal'
import Link from 'next/link'

export default function Wallet () {
  const t = useTranslations('Profile.Wallet')
  const format = useFormatter()

  const [viewValue, setViewValue] = useState(true)
  const [viewAccount, setViewAccount] = useState(true)
  const [tooltipStatesImport, setTooltipStatesImport] = useState({})

  const {
    seller: { showBalance, showSeller },
    sales: { listSellerWithdraws },
    salesFilters
  } = useSnapshot(globalStore)

  useEffect(() => {
    sellerActions.getSellerBalance()
  }, [])

  useEffect(() => {
    const keys = ['column', 'order']

    salesActions.listSellerWithdraws({ ...buildPayload(keys, salesFilters.filters, { page: salesFilters.filters.page, perPage: salesFilters.filters.perPage }) })
  }, [listSellerWithdraws.refetch, salesFilters.filters.page, salesFilters.filters.perPage])

  const rows = listSellerWithdraws.data?.map(sale => [
    {
      item: (
        <p className='text-sm font-medium text-black-base min-w-[200px]'>
          {format.dateTime(new Date(sale.createdAt), {
            year: 'numeric',
            month: 'numeric',
            day: 'numeric',
          })}
        </p>
      ),
    },
    {
      item: (
        <p className='text-sm font-medium text-black-base'>
          {sale?.transferredAt
            ? format.dateTime(new Date(sale?.transferredAt), {
              year: 'numeric',
              month: 'numeric',
              day: 'numeric',
            })
            : '-'}
        </p>
      ),
    },
    {
      item: <Tooltip
        message={sale.reason}
        side="bottom"
        open={tooltipStatesImport[sale.createdAt] || false}
      >
        <StatusBadge
          status={sale.status}
          onMouseEnter={() => {
            if (sale.reason) {
              setTooltipStatesImport(prevState => ({
                ...prevState,
                [sale.createdAt]: true,
              }))
            }
          }}
          onMouseLeave={() => {
            if (sale.reason) {
              setTooltipStatesImport(prevState => ({
                ...prevState,
                [sale.createdAt]: false,
              }))
            }
          }}
          className={'cursor-pointer'}
        >
          {t(`Status.${sale.status}`)}
        </StatusBadge>
      </Tooltip>,
    },
    {
      item: <StatusBadge status={sale.isAutomatic ? 'automatic' : 'manual'}>
        {sale.isAutomatic ? t('automatic') : t('manual')}
      </StatusBadge>,
    },
    {
      item: <p className='text-sm font-medium text-black-base'>{format.number(sale.amount / 100 || 0, {
        style: 'currency',
        currency: 'BRL',
      })}</p>,
    },
  ])

  if (listSellerWithdraws.firstLoading || showBalance.firstLoading) {
    return (
      <>
        <div className='w-full mt-[56px] flex flex-wrap gap-14'>
          <Skeleton className='w-full h-[48px] rounded-[4px]' />
        </div>
        <div className='w-full mt-[56px] flex flex-wrap gap-14'>
          <Skeleton className='w-full h-[48px] rounded-[4px]' />
        </div>
      </>
    )
  }

  return (
    <div className='w-full flex flex-col gap-5'>
      <div className='w-full flex flex-wrap gap-5 justify-between'>
        <div className='w-full max-w-[520px] flex flex-col gap-14 cm-box py-8 px-6'>
          <div className='flex gap-2 items-center'>
            <p className='text-lg font-semibold text-black-base'>{t('withdraw')} </p>
            {
              viewValue ? (<Icons.EyeHidden className='cursor-pointer' onClick={() => setViewValue(false)} />) : (<Icons.EyeVisible className='cursor-pointer' onClick={() => setViewValue(true)} />)
            }
          </div>
          <div className='w-full flex justify-between items-end'>
            <div className='flex flex-col'>
              <p className='text-sm font-medium text-black-base'>{t('availableWithdrawal')}</p>
              {
                viewValue
                  ? (
                    <p className='text-[32px] font-semibold text-black-base'>{format.number(showBalance.data?.balance / 100 || 0, {
                      style: 'currency',
                      currency: 'BRL',
                    })}</p>
                    )
                  : (
                    <p className='text-[32px] font-semibold text-black-base'>R$ * * * * *</p>
                    )
              }
              {(showBalance.data?.balance === 0 || showBalance.data?.balance === undefined) ? <p className='text-xs font-medium text-gray-500'>{t('withdrawinfo')}</p> : <p className='text-xs font-medium text-gray-500'>{t('totalBalance')}</p>}
            </div>
            {showBalance.data?.balance > 0 && <Button disabled={!showBalance.data?.balance} onClick={() => modalActions.open({ id: Drawers.WITHDRAW_SALES })} className='min-w-[133px] text-sm font-semibold'>{t('transferValues')}</Button>}
          </div>
        </div>
        <div className='w-full max-w-[732px] min-h-[232px] flex justify-between cm-box py-8 px-6'>
          <div className='flex gap-2'>
            <p className='text-lg font-semibold text-black-base'>{t('account')}</p>
            {
              viewAccount ? (<Icons.EyeHidden className='cursor-pointer' onClick={() => setViewAccount(false)} />) : (<Icons.EyeVisible className='cursor-pointer' onClick={() => setViewAccount(true)} />)
            }
          </div>
          <div className='w-full max-w-[388px] flex flex-col gap-[23px]'>
            <div className='flex justify-between'>
              <p className='text-sm font-semibold text-gray-900'>{t('bank')}</p>
              {viewAccount ? <p className='text-sm font-medium text-gray-900 w-full text-center'>{banks.find(bank => bank.value === showSeller.data?.bankAccount.bankCode)?.label || t('notfound')}</p> : <p className='text-sm font-medium text-gray-900 w-full text-center'>****</p>}
            </div>
            <hr />
            <div className='flex justify-between'>
              <div className='flex justify-between w-1/3 gap-2'>
                <p className='text-sm font-semibold text-gray-900'>{t('agency')}</p>
                {viewAccount ? (<p className='text-sm font-medium text-gray-900'>{showSeller.data?.bankAccount.agency}-{showSeller.data?.bankAccount.agencyDigit}</p>) : (<p className='text-sm font-medium text-gray-900'>****</p>)}
              </div>
              <div className='flex justify-between w-1/2 gap-2'>
                <p className='text-sm font-semibold text-gray-900'>{t('account2')}</p>
                {viewAccount ? (<p className='text-sm font-medium text-gray-900'>{showSeller.data?.bankAccount.account}-{showSeller.data?.bankAccount.accountDigit}</p>) : (<p className='text-sm font-medium text-gray-900'>****</p>)}
              </div>
            </div>
            {showSeller.data?.bankAccount === undefined ? <Link href='/seller'><Button variant='outlined' className='min-w-full'>{t('registerBankAccount')}</Button></Link> : <Link href='/seller'><Button variant='outlined' className='min-w-full'>{t('edit')}</Button></Link>}
          </div>
        </div>
        <div className='bg-white w-full rounded-2xl pb-4'>
          <p className='p-5 border-b border-gray-200 w-full text-lg font-semibold text-black-base'>{t('extract')}</p>
          {
            (listSellerWithdraws.data && listSellerWithdraws.data.length > 0)
              ? (
                <Table rows={rows} />
                )
              : (
                <div className='w-full flex justify-center items-center min-h-[200px]'>
                  <p className='text-sm font-semibold'>{t('withdrawinfo')}</p>
                </div>
                )
          }
        </div>
      </div>
      <WithDrawDrawer />
      <RefundModal />
    </div>
  )
}
