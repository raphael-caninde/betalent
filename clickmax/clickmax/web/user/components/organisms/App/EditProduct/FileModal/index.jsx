'use client'

import { FormKeys, Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { Checkbox } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import { Button, Input, Label, Modal, TextArea } from '@clickmax/ui'
import { useState } from 'react'
import { useErrors } from '@/hooks'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ProductSchema } from '@/schemas'
import { productStore } from '@/store/ducks/product'
import { useParams } from 'next/navigation'

export default function FileModal () {
  const t = useTranslations('EditProduct.FilesDrawer.File')
  const { productId } = useParams()

  const [isChecked, setIsChecked] = useState(false)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const {
    createDeliverable2xx: { isLoading }
  } = useSnapshot(productStore)

  const {
    handleSubmit,
    register,
    setValue,
    reset,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(ProductSchema.createDeliverable),
    mode: 'all',
  })

  const onSubmit = handleSubmit(async (data) => {
    const fileInfo = {
      url: info?.url,
      size: info?.size,
      type: info?.type,
    }

    const newData = {
      offerId: productId,
      ...fileInfo,
      title: data?.title,
      description: data?.description,
      category: 'file'
    }

    const { isSuccess, error } = await globalActions.product.createDeliverable2xx({ createDeliverableBody: newData })

    if (isSuccess) {
      handleClose()
      reset()
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
    handleClose()
    reset()
  })

  return (
    <Modal.Root open={id === Modals.UPDATE_FILE} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content>
          <Modal.Title className='pb-5 text-2xl font-semibold text-black-base'>{t('titleModal')}</Modal.Title>
          <form id={FormKeys.UPLOAD_DELIVERABLE} onSubmit={onSubmit} className='w-full max-w-[598px] flex flex-col gap-4 pb-8'>
            <div className='flex flex-col gap-4'>
              <Label>{t('nameLabel')}</Label>
              <Input.Field placeholder={t('namePlaceholder')} {...register('title')} error={'title' in errors} />
            </div>
            <div className='flex flex-col gap-4'>
              <Label>{t('descriptionLabel')}</Label>
              <TextArea
                maxLength={160}
                onValueChange={value => setValue('description', value)}
                error={'description' in errors}
                className='[&>textarea]:py-4'
              />
            </div>
            <div className='w-full flex items-center gap-[14px]'>
              <Checkbox onCheckedChange={(checked) => {
                setIsChecked(checked)
              }} />
              <p className='text-xs font-medium text-black-base'>{t('checkModal')}</p>
            </div>
          </form>
          <Button type='submit' form={FormKeys.UPLOAD_DELIVERABLE} isLoading={isLoading} disabled={!isChecked || isLoading} className='min-w-full flex justify-center'>{t('save')}</Button>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
