'use client'

import {
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { Button, Input, Label, TextArea } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ProductSchema } from '@/schemas'
import { useParams } from 'next/navigation'
import { useErrors } from '@/hooks'

export default function DeliveryEmailContent ({ handleClose }) {
  const t = useTranslations('EditProduct.FilesDrawer')
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { productId } = useParams()

  const {
    drawer: { info },
    product: { createDeliverable2xx, showOffer }
  } = useSnapshot(globalStore)

  const {
    handleSubmit,
    register,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProductSchema.deliveryEmail),
    mode: 'all',
    defaultValues: {
      bodyText: showOffer.data?.deliverables[0]?.email.bodyText,
      buttonText: showOffer.data?.deliverables[0]?.email.buttonText,
      urlDeliveryEmail: showOffer.data?.deliverables[0]?.url
    }
  })

  const onSubmit = handleSubmit(async (data) => {
    if (info?.isEdit) {
      const { isSuccess, error } = await globalActions.product.updateDeliverable({ id: info?.id, updateDeliverableBody: { offerId: productId, category: 'email', email: { bodyText: data.bodyText, buttonText: data.buttonText }, url: data.urlDeliveryEmail } })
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

    const { isSuccess, error } = await globalActions.product.createDeliverable2xx({ createDeliverableBody: { offerId: productId, category: 'email', email: { bodyText: data.bodyText, buttonText: data.buttonText }, url: data.urlDeliveryEmail } })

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

  return (
    <form onSubmit={onSubmit} className="flex flex-col h-full justify-between">
      <div className="flex flex-col justify-between relative">
        <SheetHeader className="pb-10">
          <SheetTitle>{t('DeliveryEmail.title')}</SheetTitle>
        </SheetHeader>
        <div className='w-full flex flex-col gap-4'>
          <p className='text-sm font-medium text-gray-600'>{t('DeliveryEmail.description')}</p>

          <div className='flex flex-col gap-4'>
            <Label className='text-sm font-medium text-black-base'>{t('DeliveryEmail.text')}</Label>
            <TextArea {...register('bodyText')} error={'bodyText' in errors} />
          </div>

          <div className='flex flex-col gap-4'>
            <Label className='text-sm font-medium text-black-base'>{t('DeliveryEmail.cta')}</Label>
            <Input.Field {...register('buttonText')} error={'buttonText' in errors} placeholder={t('DeliveryEmail.ctaPlaceholder')} />
          </div>

          <div className='flex flex-col gap-4'>
            <Label className='text-sm font-medium text-black-base'>{t('DeliveryEmail.url')}</Label>
            <Input.Field type='url' {...register('urlDeliveryEmail')} error={'urlDeliveryEmail' in errors} placeholder={t('DeliveryEmail.urlPlaceholder')} />
          </div>
        </div>
      </div>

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
    </form>
  )
}
