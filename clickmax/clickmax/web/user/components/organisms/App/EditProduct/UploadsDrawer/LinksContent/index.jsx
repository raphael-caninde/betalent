'use client'

import {
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { Button, Icons, Input, Label } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useEffect, useState } from 'react'
import { useErrors } from '@/hooks'
import { useParams } from 'next/navigation'

export default function LinksContent ({ handleClose }) {
  const t = useTranslations('EditProduct.FilesDrawer')
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)
  const { productId } = useParams()

  const {
    drawer: { info },
    product: { createDeliverable2xx }
  } = useSnapshot(globalStore)

  const [links, setLinks] = useState([])
  const [disableAddLink, setDisableAddLink] = useState(true)

  useEffect(() => {
    if (links.length > 0) {
      const lastItem = links[links.length - 1]
      if (lastItem.title === '' || lastItem.url === '') {
        setDisableAddLink(true)
        return
      }

      setDisableAddLink(false)
    } else {
      handleAddLink()
    }
  }, [links])

  useEffect(() => {
    if (info?.links) {
      setLinks(info?.links)
    }
  }, [info?.links])

  const handleAddLink = () => {
    setLinks(prevState => [...prevState, { title: '', url: '' }])
  }

  const handleRemoveLink = (index) => {
    setLinks(prevState => prevState.filter((_, idx) => idx !== index))
  }

  const onSubmit = async (e) => {
    e.preventDefault()
    if (info?.isEdit) {
      const { isSuccess, error } = await globalActions.product.updateDeliverable({ id: info?.id, updateDeliverableBody: { offerId: productId, category: 'link', links } })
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

    const { isSuccess, error } = await globalActions.product.createDeliverable2xx({ createDeliverableBody: { offerId: productId, category: 'link', links } })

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
  }

  const disableSubmit = createDeliverable2xx.isLoading || links[0]?.title === '' || links[0]?.url === ''

  return (
    <form onSubmit={onSubmit} className="flex flex-col h-full justify-between">
      <div className="flex flex-col justify-between relative">
        <SheetHeader className="pb-10">
          <SheetTitle>{t('Links.title')}</SheetTitle>
        </SheetHeader>
        <div className='w-full flex flex-wrap justify-between gap-5'>
          {
            links.map((link, index) => (
              <div key={index} className='w-full flex justify-between items-end gap-2'>
                <div className='w-full flex flex-col gap-4'>
                  <Label className='text-sm font-medium text-black-base'>{t('Links.titleLabel')}</Label>
                  <Input.Field
                    type='text'
                    placeholder={t('Links.titlePlaceholder')}
                    value={link.title}
                    onChange={(event) => {
                      setLinks(prevState => prevState.map((item, idx) => idx === index ? { ...item, title: event.target.value } : item))
                    }}
                  />
                </div>
                <div className='w-full flex flex-col gap-4'>
                  <Label className='text-sm font-medium text-black-base'>{t('Links.urlLabel')}</Label>
                  <Input.Field
                    type='url'
                    placeholder={t('Links.urlPlaceholder')}
                    value={link.url}
                    onChange={(event) => {
                      setLinks(prevState => prevState.map((item, idx) => idx === index ? { ...item, url: event.target.value } : item))
                    }}
                  />
                </div>
                <div className='min-w-[24px]'>
                {
                  index !== 0 && (
                    <Icons.Delete width={24} height={24} onClick={() => handleRemoveLink(index)} className='cursor-pointer mb-3' />
                  )
                }
                </div>
              </div>
            ))
          }
          <div className='w-full flex justify-center items-center py-4 bg-[#F8F9FA] rounded-2xl'>
            <Button type='button' variant='outlined' disabled={disableAddLink} onClick={handleAddLink} className='min-w-[166px]'>{t('Links.addedLink')}</Button>
          </div>
        </div>
      </div>
      <SheetFooter
        className={cn(
          'sm:flex-col sm:items-center sm:justify-center gap-4'
        )}
      >
        <Button type="submit" className="min-w-[286px] py-4 px-6" disabled={disableSubmit} isLoading={createDeliverable2xx.isLoading} >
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
