'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { useTranslations, useFormatter } from 'next-intl'
import { Drawers } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button, Label, Spinner } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { InputCurrency } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { useErrors } from '@/hooks'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { SalesSchema } from '@/schemas'

export default function WithDrawDrawer () {
  const t = useTranslations('Sales.Products.Withdraw')
  const format = useFormatter()
  const errorMessages = useTranslations('Error')
  const [amountTransferred, setAmountTransferred] = useState()
  const [withdrawalReleased, setWithdrawalReleased] = useState(true)

  const { getMessage } = useErrors(errorMessages)

  const {
    modal: { id, info },
    sales: { withdrawSellerBalance, showDashboard }
  } = useSnapshot(globalStore)

  const {
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(SalesSchema.withdraw),
    mode: 'all',
  })

  const handleClose = () => {
    reset()
    setWithdrawalReleased(true)
    setAmountTransferred()
    modalActions.close()
  }

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess, error } = await globalActions.sales.withdrawSellerBalance(data)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success'
      })

      handleClose()
      return
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }
  )

  useEffect(() => {
    if (info?.id) {
      globalActions.sales.getTransactionDrawer(info.id, info.type)
    }
  }, [info])

  useEffect(() => {
    if (watch('value') > showDashboard.data?.balance) {
      setWithdrawalReleased(false)
    } else {
      setWithdrawalReleased(true)
    }
  }, [amountTransferred])

  return (
    <Sheet
      open={id === Drawers.WITHDRAW_SALES}
      onOpenChange={handleClose}
    >
      <SheetContent>
        <form onSubmit={onSubmit} className='flex flex-col justify-between h-full py-6 px-0'>
          <div className='flex flex-col gap-8 '>
            <SheetHeader>
              <SheetTitle>
                <p className='text-[22px] font-semibold text-black-base'>{t('title')}</p>
              </SheetTitle>
            </SheetHeader>
            <div className='w-full flex justify-between pt-10'>
              <div className='w-full flex flex-col gap-7'>
                <p className='text-sm font-semibold text-black-base'>{t('totalBalance')}</p>
                <p className='text-2xl font-semibold text-gray-900'>{format.number((showDashboard.data?.accountBalance / 100) || 0, {
                  style: 'currency',
                  currency: 'BRL',
                })}</p>
              </div>
              <div className='w-full flex flex-col gap-7'>
                <p className='text-sm font-semibold text-black-base'>{t('availableTransfer')}</p>
                <p className='text-2xl font-semibold text-gray-900'>{format.number((showDashboard.data?.balance / 100) || 0, {
                  style: 'currency',
                  currency: 'BRL',
                })}</p>
              </div>
            </div>
            <hr />
            <div className='pr-12 flex flex-col gap-6'>
              <div className='flex flex-col gap-4'>
                <Label>{t('amountTransferred')}</Label>
                <InputCurrency
                  defaultValue={amountTransferred}
                  onValueChange={(v) => {
                    setValue('value', parseInt(v.value))
                    setAmountTransferred(parseInt(v.value))
                  }}
                  error={'value' in errors || !withdrawalReleased} />
                <button
                  type='button'
                  className='text-sm font-semibold text-primary-800 text-end cursor-pointer'
                  onClick={() => {
                    setValue('value', showDashboard.data?.balance)
                    setAmountTransferred(showDashboard.data?.balance)
                  }}
                >{t('transferTotal')}</button>
              </div>
              {
                amountTransferred && (
                  <>
                    <p className='text-[22px] font-semibold text-black-base'>{t('resume')}</p>
                    <div className='w-full flex justify-between items-center'>
                      <p className='text-sm font-semibold text-black-base'>{t('amountTransferred')}</p>
                      <p className='text-sm font-semibold text-black-base'>{format.number(amountTransferred / 100 || 0, {
                        style: 'currency',
                        currency: 'BRL',
                      })}</p>
                    </div>
                    {/* <div className='w-full flex justify-between items-center'>
                        <p className='text-sm font-semibold text-black-base'>{t('rateService')}</p>
                        <p className='text-sm font-semibold text-black-base'>{format.number(data?.clickmaxFee - data?.value || 0, {
                          style: 'currency',
                          currency: 'BRL',
                        })}</p>
                        </div>
                        <div className='w-full flex justify-between items-center'>
                        <p className='text-sm font-semibold text-black-base'>{t('rateTransfer')}</p>
                        <p className='text-sm font-semibold text-black-base'>{format.number(data?.clickmaxFee - data?.value || 0, {
                          style: 'currency',
                          currency: 'BRL',
                        })}</p>
                      </div> */}
                    <hr className='bg-gray-800 h-[1.2px]' />
                    <div className='w-full flex justify-between items-center'>
                      <p className='text-sm font-semibold text-black-base'>{t('amountReceivable')}</p>
                      <p className='text-lg font-semibold text-[#3A9020]'>{format.number(amountTransferred / 100 || 0, {
                        style: 'currency',
                        currency: 'BRL',
                      })}</p>
                    </div>
                  </>
                )
              }
            </div>
          </div>
          <div className='w-full items-center flex flex-col gap-6'>
            <Button
              size='large'
              className={cn('w-full min-w-[286px]', {
                'hover:bg-gray-100': withdrawSellerBalance.isLoading
              })}
              disabled={watch('value') === undefined || !withdrawalReleased || !showDashboard.data?.balance}
            >
              {withdrawSellerBalance.isLoading ? <Spinner className="w-5 h-5" /> : t('confirm')}
            </Button>
            <Button
              onClick={handleClose}
              className='w-full min-w-[286px]'
              size='large'
              variant='outlined'
            >
              {t('cancel')}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
}
