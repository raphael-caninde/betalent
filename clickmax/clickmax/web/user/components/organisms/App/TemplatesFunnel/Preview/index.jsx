'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'
import { useSnapshot } from 'valtio'
import Image from 'next/image'

import { globalActions, globalStore } from '@/store'
import { Modal } from '@/components/molecules'
import { Badge } from '@/components/atoms'
import { cn } from '@/utils/classnames'
import { Modals } from '@/constants'

export default function Preview ({ handleSelect }) {
  const { modal: { id, info: funnel } } = useSnapshot(globalStore)
  const t = useTranslations('TemplatePages.Body')

  function handleClose () {
    globalActions.modal.close()
  }

  return (
    <Modal open={id === Modals.FUNNEL_PREVIEW} onOpenChange={handleClose}>
      <Modal.Body className='sm:w-[80%] sm:max-w-[1155px] !p-0 relative h-[70vh] lg:h-[80vh] xl:h-[85vh] 2xl:h-[90vh]'>
        <div className='max-h-[calc(100%-67px)] overflow-y-auto p-6'>
          <div className='flex items-center justify-between'>
            <div>
              <Modal.Title className='font-bold'>{funnel?.name}</Modal.Title>

              <div className='flex items-center gap-3 mt-1 mb-6'>
                <p className='text-xs flex gap-2 text-details-outline font-bold'>{t('category')} <span className='text-subtitle font-medium'>{t(funnel?.type)}</span></p>
                <div className='h-4 w-[1px] bg-details-line' />
                <p className='text-xs flex gap-2 text-details-outline font-bold'>{t('pages')} <span className='text-subtitle font-medium'>{funnel?.pageCount}</span></p>
              </div>
            </div>

            <Badge colorScheme='green'>{t(funnel?.category)}</Badge>
          </div>

          {funnel?.imageUrl
            ? (
                <Image src={funnel?.imageUrl} width={1280} height={720} className='rounded border border-solid border-details-line2' alt='funnel thumb' />
              )
            : (
                <img src='https://placehold.co/1107x601' className='rounded border border-solid border-details-line2' />
              )
          }

          <div className='flex mt-6 gap-12 items-center'>
            {funnel?.description && (
              <p className='text-sm font-medium pr-12 border-r border-solid border-details-line text-subtitle whitespace-pre-line w-full'>
                {funnel?.description}
              </p>
            )}

            <div className={cn('flex min-w-max gap-3', funnel?.description ? '' : 'ml-auto')}>
              {funnel?.ownerImage
                ? <img src={funnel?.ownerImage} className='rounded-full w-9 h-9' />
                : <div className='w-6 h-6 rounded-full bg-primary-max' />}

              <div>
                <p className='text-sm font-bold text-heading'>{funnel?.ownerName}</p>
                <p className='text-xs font-medium text-subtitle'>
                  {t('createAt')} {new Date(funnel?.createdAt).toLocaleDateString('pt-BR', { year: 'numeric', month: 'numeric', day: 'numeric' })}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className='fixed bottom-0 left-0 w-full px-6 py-4 bg-white border-t border-t-details-line'>
          <div className='flex gap-6 justify-end w-full'>
            <Button variant='outlined' onClick={handleClose}>{t('cancel')}</Button>
            {
              funnel?.category === 'premium'
                ? (
                    <Button>{t('preSale')}</Button>
                  )
                : (
                    <Button
                      onClick={() => {
                        handleClose()
                        handleSelect(funnel)
                      }}
                    >
                      {t('save')}
                    </Button>
                  )
            }
          </div>
        </div>
      </Modal.Body>
    </Modal>
  )
}
