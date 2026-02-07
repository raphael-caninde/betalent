'use client'

import {
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/molecules/Sheet'
import { useTranslations } from 'next-intl'
import { Modals } from '@/constants'
import { globalActions, globalStore } from '@/store'
import { useSnapshot } from 'valtio'
import { Button, Icons } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { FileDrop } from '@/components/molecules'
import { formatFileSize } from '@/utils/formatFileSize'
import { useParams } from 'next/navigation'
import { getMetaType } from '@/utils/checkMimetype'

export default function FileContent ({ handleClose }) {
  const t = useTranslations('EditProduct.FilesDrawer')

  const { productId } = useParams()

  const {
    product: { showOffer }
  } = useSnapshot(globalStore)

  const handleChangeFile = async (files) => {
    const file = files[0]

    const fileType = getMetaType(file?.type)

    if (file?.size > 500 * 1024 * 1024) {
      return globalActions.toast.open({ title: t('changeFileTitle'), description: t('changeFileSubtitle'), type: 'error' })
    }

    const { isSuccess, response } = await globalActions.product.uploadDeliverable(productId, file)

    if (isSuccess && response) {
      globalActions.modal.open({ id: Modals.UPDATE_FILE, info: { type: fileType, size: file?.size, url: response } })
      return
    }

    globalActions.toast.open({ type: 'error', description: t('uploadError') })
  }

  return (
    <div className="flex flex-col h-full justify-between">
      <div className="flex flex-col justify-between items-start relative">
        <SheetHeader className="pb-10">
          <SheetTitle>{t('File.title')}</SheetTitle>
        </SheetHeader>
        <div className='w-full py-8 flex flex-col gap-5'>
          <FileDrop
            fileDropConfig={{
              onDrop: handleChangeFile,
            }}
            className={cn('w-full bg-[#F8F9FA] rounded-2xl py-8 gap-8 cursor-pointer min-h-[]')}
          >
            <Icons.File width={64} height={64} className='stroke-primary-900 m-auto' />
            <p className='text-sm font-semibold text-primary-800 text-center py-8'>{t('File.uploadTitle')}</p>
            <p className='text-center text-sm font-medium text-gray-500'>{t('File.uploadDescription')}</p>

          </FileDrop>

          <div className='w-full flex flex-col gap-5'>
            <p className='text-sm font-semibold text-black-base'>{t('File.uploads')}</p>

            {
              showOffer.data?.deliverables && showOffer.data?.deliverables.length > 0 && (
                showOffer.data?.deliverables.map(deliverable => (
                  <div key={deliverable} className='w-full flex justify-between items-start pb-[29px] border-b-2 border-gray-100'>
                    <div className='w-full flex gap-3'>
                      <div className='min-w-[72px] min-h-[70px] max-h-[70px] flex justify-center items-center bg-gray-100 rounded-lg'>
                        <Icons.File width={24} height={24} />
                      </div>
                      <div className='w-full flex flex-col gap-3 max-w-[340px]'>
                        <p className='text-sm font-medium text-black-base leading-none'>{deliverable.title}</p>
                        <p className='text-xs font-medium text-gray-600 leading-[150%]'>{deliverable.description}</p>
                      </div>
                    </div>
                    <div className='flex gap-3 items-center'>
                      <p className='text-xs font-medium text-black-base min-w-max'>{formatFileSize(deliverable.size)}</p>
                      |
                      <Icons.Delete className='cursor-pointer' width={16} height={16} onClick={() => globalActions.modal.open({ id: Modals.DELETE_DELIVERY, info: { id: deliverable.id } })} />
                    </div>
                  </div>
                ))
              )
            }
          </div>
        </div>
      </div>
      <SheetFooter
        className={cn(
          'sm:flex-col sm:items-center sm:justify-center gap-4'
        )}
      >
        <Button
          type="button"
          variant='outlined'
          onClick={handleClose}
          className="min-w-[286px] ring-0 text-primary-800"
        >
          {t('close')}
        </Button>
      </SheetFooter>
    </div>
  )
}
