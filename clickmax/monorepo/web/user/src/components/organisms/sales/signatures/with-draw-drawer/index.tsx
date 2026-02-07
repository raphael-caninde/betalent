import { Button, Label } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import type { AxiosError } from 'axios'
import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import { useSnapshot } from 'valtio'
import InputCurrency from '@/components/atoms/Input-currency'
import Spinner from '@/components/atoms/spinner'
import { useSheet } from '@/hook/use-sheet'
import SalesSchema from '@/schemas/sales'
import { useWithdrawSellerBalanceMutation } from '@/services/payments/use-payment-mutation'
import { useGetSalesDashboardQuery } from '@/services/payments/use-payment-query'
import type { ErrorResponse } from '@/shared/api/http-client'
import { cn } from '@/shared/lib/classnames'
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/shared/ui/sheet'
import { appToast } from '@/shared/ui/toast'
import { salesFiltersStore } from '@/store/ducks/sales-filters'
import { formatCurrency } from '@/utils/format-currency'
import { getErrorMessage } from '@/utils/get-error-message'

export const WithDrawDrawer = NiceModal.create(() => {
  const { t: translations } = useTranslation()
  const t = translations('Sales.Products.Withdraw', {
    returnObjects: true,
  })

  const { visible, close } = useSheet()

  const errorMessages = translations('Error', { returnObjects: true })

  const [amountTransferred, setAmountTransferred] = useState(0)
  const [withdrawalReleased, setWithdrawalReleased] = useState(true)

  const { filters: salesFilters } = useSnapshot(salesFiltersStore)

  const { data: showDashboard } = useGetSalesDashboardQuery({
    range: salesFilters?.range || 'month',
    client: salesFilters?.client || '',
    productId: salesFilters?.productId || '',
    status: salesFilters?.status || 'all',
  })

  const {
    mutate: withdrawSellerMutate,
    error,
    isSuccess,
    isPending,
  } = useWithdrawSellerBalanceMutation()
  const errorAxios = error as AxiosError<ErrorResponse>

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
    setAmountTransferred(0)
    close()
  }

  const onSubmit = handleSubmit((data) => {
    withdrawSellerMutate({
      value: data.value,
    })
  })

  /*   useEffect(() => {
      if (info?.id) {
        globalActions.sales.getTransactionDrawer(info.id, info.type)
      }
    }, [info]) */

  useEffect(() => {
    if (isSuccess) {
      appToast.success({
        title: t.Toast.title,
        description: t.Toast.description,
      })
      handleClose()
      return
    }
  }, [isSuccess])

  useEffect(() => {
    if (errorAxios?.code) {
      appToast.error({
        title: '',
        description: getErrorMessage(errorAxios?.code, errorMessages),
      })
    }
  }, [errorAxios?.code, errorMessages])

  useEffect(() => {
    if (watch('value') > (showDashboard?.balance || 0)) {
      setWithdrawalReleased(false)
    } else {
      setWithdrawalReleased(true)
    }
  }, [amountTransferred, showDashboard?.balance, watch])

  return (
    <Sheet open={visible} onOpenChange={handleClose}>
      <SheetContent>
        <form
          onSubmit={() => {
            void onSubmit()
          }}
          className="flex h-full flex-col justify-between px-0 py-6"
        >
          <div className="flex flex-col gap-8">
            <SheetHeader>
              <SheetTitle>
                <p className="font-semibold text-[22px] text-black-base">{t.title}</p>
              </SheetTitle>
            </SheetHeader>
            <div className="flex w-full justify-between pt-10">
              <div className="flex w-full flex-col gap-7">
                <p className="font-semibold text-black-base text-sm">{t.totalBalance}</p>
                <p className="font-semibold text-2xl text-gray-900">
                  {formatCurrency((showDashboard?.accountBalance || 0) / 100 || 0)}
                </p>
              </div>
              <div className="flex w-full flex-col gap-7">
                <p className="font-semibold text-black-base text-sm">{t.availableTransfer}</p>
                <p className="font-semibold text-2xl text-gray-900">
                  {formatCurrency((showDashboard?.balance || 0) / 100 || 0)}
                </p>
              </div>
            </div>
            <hr />
            <div className="flex flex-col gap-6 pr-12">
              <div className="flex flex-col gap-4">
                <Label>{t.amountTransferred}</Label>
                <InputCurrency
                  defaultValue={amountTransferred}
                  onValueChange={(v) => {
                    setValue('value', Number.parseInt(v.value, 10))
                    setAmountTransferred(Number.parseInt(v.value, 10))
                  }}
                  error={'value' in errors || !withdrawalReleased}
                />
                <button
                  type="button"
                  className="cursor-pointer text-end font-semibold text-primary-800 text-sm"
                  onClick={() => {
                    setValue('value', showDashboard?.balance)
                    setAmountTransferred(showDashboard?.balance || 0)
                  }}
                >
                  {t.transferTotal}
                </button>
              </div>
              {amountTransferred && (
                <>
                  <p className="font-semibold text-[22px] text-black-base">{t.resume}</p>
                  <div className="flex w-full items-center justify-between">
                    <p className="font-semibold text-black-base text-sm">{t.amountTransferred}</p>
                    <p className="font-semibold text-black-base text-sm">
                      {formatCurrency(amountTransferred / 100 || 0)}
                    </p>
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
                  <hr className="h-[1.2px] bg-gray-800" />
                  <div className="flex w-full items-center justify-between">
                    <p className="font-semibold text-black-base text-sm">{t.amountReceivable}</p>
                    <p className="font-semibold text-[#3A9020] text-lg">
                      {formatCurrency(amountTransferred / 100 || 0)}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
          <div className="flex w-full flex-col items-center gap-6">
            <Button
              size="large"
              className={cn('w-full min-w-[286px]', {
                'hover:bg-gray-100': isPending,
              })}
              disabled={
                watch('value') === undefined || !withdrawalReleased || !showDashboard?.balance
              }
            >
              {isPending ? <Spinner className="h-5 w-5" /> : t.confirm}
            </Button>
            <Button
              onClick={handleClose}
              className="w-full min-w-[286px]"
              size="large"
              variant="outlined"
            >
              {t.cancel}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  )
})
