'use client'

import {
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { Button, Icons, Input, Label, Select } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ProductSchema } from '@/schemas'
import { useErrors } from '@/hooks'
import { formatDataISO } from '@/utils/formatDataIso'

const hours = Array.from({ length: 24 }, (_, i) => {
  const hour = String(i).padStart(2, '0') + ':00'
  return { label: hour, value: hour }
})

export default function EventContent ({ handleClose }) {
  const t = useTranslations('EditProduct.FilesDrawer')
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { productId } = useParams()

  const {
    drawer: { info },
    product: { showOffer, createDeliverable2xx }
  } = useSnapshot(globalStore)

  const [startDate, setInitialDate] = useState()
  const [endDate, setFinalDate] = useState()
  const [startTime, setStartTime] = useState()
  const [endTime, setEndTime] = useState()

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProductSchema.event),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    if (info?.isEdit) {
      const { isSuccess, error } = await globalActions.product.updateDeliverable({ id: info?.id, updateDeliverableBody: { offerId: productId, category: 'event', event: data, url: data.urlOnlineEvents } })
      if (isSuccess) {
        globalActions.toast.open({
          title: t('ToastUpload.title'),
          description: t('ToastUpload.description'),
          type: 'success',
        })
        handleClose()

        return
      }

      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
      return
    }

    const { isSuccess, error } = await globalActions.product.createDeliverable2xx({ createDeliverableBody: { offerId: productId, category: 'event', event: data, url: data.urlOnlineEvents } })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('ToastUpload.title'),
        description: t('ToastUpload.description'),
        type: 'success',
      })
      handleClose()

      return
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  })

  useEffect(() => {
    if (showOffer.data?.deliverables[0]?.event) {
      setInitialDate(formatDataISO(showOffer.data?.deliverables[0].event.startDate))
      setFinalDate(formatDataISO(showOffer.data?.deliverables[0].event.endDate))
      setStartTime({ id: showOffer.data?.deliverables[0].event.startTime, value: showOffer.data?.deliverables[0].event.startTime })
      setEndTime({ id: showOffer.data?.deliverables[0].event.endTime, value: showOffer.data?.deliverables[0].event.endTime })

      setValue('startDate', showOffer.data?.deliverables[0].event.startDate)
      setValue('endDate', showOffer.data?.deliverables[0].event.endDate)
      setValue('startTime', showOffer.data?.deliverables[0].event.startTime)
      setValue('endTime', showOffer.data?.deliverables[0].event.endTime)
      setValue('urlOnlineEvents', showOffer.data?.deliverables[0].url)
    }
  }, [showOffer.data?.deliverables])

  return (
    <form onSubmit={onSubmit} className="flex flex-col h-full justify-between">
      <div className="flex flex-col justify-between relative">
        <SheetHeader className="pb-10">
          <SheetTitle>{t('OnlineEvents.title')}</SheetTitle>
        </SheetHeader>

        <div className='w-full flex flex-col gap-4'>
          <div className='w-full flex justify-between gap-2'>
            <div className='w-full flex flex-wrap gap-4'>
              <Label className='text-sm font-medium text-black-base'>{t('OnlineEvents.startDate')}</Label>
              <Input.Pattern
                type='text'
                placeholder='DD / MM / AAAA'
                format='##/##/####'
                size='medium'
                value={startDate}
                error={'startDate' in errors}
                onChange={(event) => {
                  const [day, month, year] = event.target.value.split('/').map(Number)
                  const dateObject = new Date(year, month - 1, day)
                  const isoDate = dateObject.toISOString()

                  setInitialDate(event.target.value)
                  setValue('startDate', isoDate)
                }}
              />
            </div>

            <div className='w-full flex flex-col gap-4'>
              <Label className='text-sm font-medium text-black-base'>{t('OnlineEvents.hours')}</Label>
              <Select.Root
                onSelectedItemChange={({ selectedItem }) => { setStartTime({ id: selectedItem.id, value: selectedItem.id }); setValue('startTime', selectedItem.value) }}
                items={hours.map(time => ({ id: time.value, value: time.label }))}
                selectedItem={startTime}
              >
                <div className='relative'>
                  <Select.Button
                    className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                    placeholder={t('OnlineEvents.select')}
                    hasError={'startTime' in errors}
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
          </div>

          <div className='w-full flex justify-between gap-2'>
            <div className='w-full flex flex-wrap gap-4'>
              <Label className='text-sm font-medium text-black-base'>{t('OnlineEvents.endDate')}</Label>
              <Input.Pattern
                type='text'
                placeholder='DD / MM / AAAA'
                format='##/##/####'
                size='medium'
                value={endDate}
                error={'endDate' in errors}
                onChange={(event) => {
                  const [day, month, year] = event.target.value.split('/').map(Number)
                  const dateObject = new Date(year, month - 1, day)
                  const isoDate = dateObject.toISOString()

                  setFinalDate(event.target.value)
                  setValue('endDate', isoDate)
                }}
              />
            </div>

            <div className='w-full flex flex-col gap-4'>
              <Label className='text-sm font-medium text-black-base'>{t('OnlineEvents.hours')}</Label>
              <Select.Root
                onSelectedItemChange={({ selectedItem }) => { setEndTime({ id: selectedItem.id, value: selectedItem.id }); setValue('endTime', selectedItem.value) }}
                items={hours.map(time => ({ id: time.value, value: time.label }))}
                selectedItem={endTime}
              >
                <div className='relative'>
                  <Select.Button
                    className='bg-white border-gray-400 rounded-full py-[11px] px-6 items-center'
                    placeholder={t('OnlineEvents.select')}
                    hasError={'endTime' in errors}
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
          </div>

          <div className='w-full flex justify-center items-center py-4 px-8 bg-[#F8F9FA] rounded-2xl'>
            <div className='w-full flex flex-col gap-4'>
              <Label className='text-sm font-medium text-black-base'>{t('OnlineEvents.url')}</Label>
              <Input.Field type='url' {...register('urlOnlineEvents')} error={'urlOnlineEvents' in errors} placeholder={t('OnlineEvents.urlPlaceholder')} />
            </div>
          </div>
        </div>

      </div>
      {

        <SheetFooter
          className={cn(
            'sm:flex-col sm:items-center sm:justify-center gap-4'
          )}
        >
          <Button type="submit" className="min-w-[286px] py-4 px-6" disabled={createDeliverable2xx.isLoading} isLoading={createDeliverable2xx.isLoading} >
            {t('save')}
          </Button>

          <Button
            type="button"
            variant='outlined'
            onClick={handleClose}
            className="min-w-[286px] ring-0 text-primary-800"
          >
            {t('close')}
          </Button>
        </SheetFooter>
      }
    </form>
  )
}
