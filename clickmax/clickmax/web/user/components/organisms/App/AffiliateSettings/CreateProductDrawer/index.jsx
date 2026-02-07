'use client'

import {
  Sheet,
  SheetContent,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Drawers } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button, Label, Input, Select, Icons } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { cn } from '@/utils/classnames'
import { ProductSchema } from '@/schemas'
import { Icons as IconsAtom, InputCurrency, Switch } from '@/components/atoms'
import { useParams, useRouter } from 'next/navigation'

const typeOfCharge = [
  {
    id: 1,
    value: 'monthly'
  },
  {
    id: 3,
    value: 'quarterly'
  },
  {
    id: 12,
    value: 'yearly'
  }
]

const firstCharge = [
  '7',
  '14',
  '30'
]

export default function CreateProductDrawer () {
  const router = useRouter()
  const { projectSlug } = useParams()

  const t = useTranslations('CreateProduct')
  const typeOfChargeTranslations = useTranslations('CreateProduct.TypeOfCharge')
  const firstChargeTranslations = useTranslations('CreateProduct.FirstCharge')

  const {
    modal: { id, info },
    project: { show },
    product: { createOffer: { isLoading, isSuccess } }
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
    reset()
  }

  const {
    handleSubmit,
    register,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProductSchema.create),
    defaultValues: {
      currency: 'BRL',
      paymentConfig: {
        pix: {
          active: false
        },
        credit: {
          active: true,
          installments: 1
        },
        boleto: {
          active: false
        },
        recurrenceType: 'unique',
        trial: false,
        recurrence: null
      }
    },
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    if (info?.variant) {
      const { isSuccess, response } = await globalActions.product.createOffer({ productId: info.productId, ...data })

      if (isSuccess) {
        globalActions.toast.open({
          title: t('Toast.titleVariant'),
          description: t('Toast.descriptionVariant'),
          type: 'success',
        })
        handleClose()
        router.push(`/projects/${projectSlug}/products/${response.id}/edit`)
      }

      return
    }

    const { isSuccess, response } = await globalActions.product.create({
      projectId: show.data?.id,
      ...data,
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()
      router.push(`/projects/${projectSlug}/products/${response.offer?.id}/edit`)
      return
    }

    handleClose()
  })

  return (
    <Sheet open={id === Drawers.CREATE_PRODUCT} onOpenChange={handleClose}>
      <SheetContent className='flex flex-col justify-between'>
        <div>
          <SheetHeader className="pb-8">
            <SheetTitle>
              {t('title')}
            </SheetTitle>
          </SheetHeader>
          <form onSubmit={onSubmit} className="w-full flex flex-col items-center">
            <div className="w-full flex flex-col gap-8 px-5 py-8 bg-[#F8F9FA] rounded-2xl">
              <div className="flex flex-col gap-3">
                <Label className='text-sm font-medium'>{t('nameLabel')}</Label>
                <Input.Field
                  placeholder={t('nameplaceholder')}
                  {...register('name')}
                  error={'name' in errors}
                />
              </div>

              <hr />

              <div className='flex flex-col gap-3'>
                <Label className='text-sm font-medium'>{t('selectLabel')}</Label>
                <div className='w-full flex justify-between items-center p-2 bg-gray-100 rounded-[32px]'>
                  <button type='button' onClick={() => setValue('paymentConfig.recurrenceType', 'unique')} className={cn('text-sm text-center cursor-pointer font-semibold min-w-[176px] text-black-base p-3 px-6 rounded-[32px] transition-colors duration-300', watch('paymentConfig.recurrenceType') === 'unique' && 'bg-white shadow-sm')}>{t('singlePayment')}</button>
                  <button type='button' onClick={() => setValue('paymentConfig.recurrenceType', 'signature')} className={cn('text-sm text-center cursor-pointer font-semibold min-w-[176px] text-black-base p-3 px-6 rounded-[32px] transition-colors duration-300', watch('paymentConfig.recurrenceType') === 'signature' && 'bg-white shadow-sm')}>{t('signature')}</button>
                </div>
              </div>

              <div className="w-full flex flex-col gap-3">
                <Label className='text-sm font-medium'>{t('initialValue')}</Label>
                <InputCurrency
                  error={'originalPrice' in errors}
                  currency={watch('currency')}
                  onValueChange={e =>
                    setValue('originalPrice', parseInt(e.value))
                  }
                  className="text-end"
                />
              </div>

              {
                watch('paymentConfig.recurrenceType') === 'signature' && (
                  <>
                    <div className='flex flex-col gap-4'>
                      <Label className='text-sm font-medium'>{t('chargeLabel')}</Label>
                      <Select.Root
                        onSelectedItemChange={({ selectedItem }) => {
                          setValue('paymentConfig.recurrence.interval', selectedItem.id)
                        }}
                        items={typeOfCharge.map(type => ({ id: type.id, value: typeOfChargeTranslations(type.value) }))}
                      >
                        <div className='relative'>
                          <Select.Button
                            className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                            hasError={errors.paymentConfig?.recurrence && 'frequency' in errors.paymentConfig.recurrence}
                          >
                            {({ selectedItem, isOpen, placeholder }) => (
                              <>
                                <div className='flex w-full items-center gap-2 truncate'>
                                  <p className='cm-select-text-button'>
                                    {selectedItem ? selectedItem.value : placeholder}
                                  </p>
                                </div>
                                {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                              </>
                            )}
                          </Select.Button>
                          <Select.List className='bg-white border-gray-400 border-t rounded-lg'>
                            {({ highlightedIndex, getItemProps, items }) =>
                              items.map((item, index) => {
                                return (
                                  <li
                                    className='cm-select-item truncate py-2 pl-5 pr-4'
                                    value={item.value}
                                    key={item.id}
                                    data-state={
                                      highlightedIndex === index ? 'selected' : 'unselected'
                                    }
                                    {...getItemProps({
                                      item: { id: item.id, value: item.value },
                                      index,
                                    })}
                                  >
                                    {item.value}
                                  </li>
                                )
                              })
                            }
                          </Select.List>
                        </div>
                      </Select.Root>
                    </div>

                    <div className='flex flex-col gap-4'>
                      <p className='text-sm font-semibold text-black-base flex justify-between items-center'>
                        {t('freeTrial')}
                        <Switch
                          enabled={watch('paymentConfig.trial')}
                          onChange={e => setValue('paymentConfig.trial', e)}
                        />
                      </p>
                    </div>

                    {
                      watch('paymentConfig.trial') && (
                        <div className='flex flex-col gap-4'>
                          <Label className='text-sm font-medium'>{t('chargeLabel')}</Label>
                          <Select.Root
                            onSelectedItemChange={({ selectedItem }) => {
                              setValue('paymentConfig.recurrence.gracePeriod', parseInt(selectedItem.id))
                            }}
                            items={firstCharge.map(type => ({ id: type, value: firstChargeTranslations(type) }))}
                          >
                            <div className='relative'>
                              <Select.Button
                                className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                                hasError={errors.paymentConfig?.recurrence && 'gracePeriod' in errors.paymentConfig.recurrence}
                              >
                                {({ selectedItem, isOpen, placeholder }) => (
                                  <>
                                    <div className='flex w-full items-center gap-2 truncate'>
                                      <p className='cm-select-text-button'>
                                        {selectedItem ? firstChargeTranslations(selectedItem.id) : placeholder}
                                      </p>
                                    </div>
                                    {isOpen ? <Icons.UpArrow /> : <Icons.ArrowDown />}
                                  </>
                                )}
                              </Select.Button>
                              <Select.List className='bg-white border-gray-400 border-t rounded-lg'>
                                {({ highlightedIndex, getItemProps, items }) =>
                                  items.map((item, index) => {
                                    return (
                                      <li
                                        className='cm-select-item truncate py-2 pl-5 pr-4'
                                        value={item.value}
                                        key={item.id}
                                        data-state={
                                          highlightedIndex === index ? 'selected' : 'unselected'
                                        }
                                        {...getItemProps({
                                          item: { id: item.id, value: item.value },
                                          index,
                                        })}
                                      >
                                        {item.value}
                                      </li>
                                    )
                                  })
                                }
                              </Select.List>
                            </div>
                          </Select.Root>
                        </div>
                      )
                    }

                  </>
                )
              }
            </div>
            <SheetFooter
              className={cn(
                'sm:flex-col sm:items-center sm:justify-center pt-[46px]'
              )}
            >
              <Button className="btn min-w-[286px] py-4 px-6" disabled={isLoading || isSuccess}>
                {t('create')}
              </Button>
            </SheetFooter>
          </form>
        </div>
        <div className='w-full flex gap-2 items-center justify-between p-3 bg-gray-100'>
          <IconsAtom.CircleInfo width={24} height={24}/>
          <p className='text-xs font-medium text-black-base'>{t('info')}</p>
        </div>
      </SheetContent>
    </Sheet>
  )
}
