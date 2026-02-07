'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { Modal, Button } from '@clickmax/ui'
import { cn } from '@/utils/classnames'

export default function ArchiveOfferModal ({ onUpdateOfferStatus }) {
  const t = useTranslations('Product.List.ArchiveOfferModal')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { product, modal } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const archiveOffer = async () => {
    const { success, error } = await globalActions.product.archiveOffer(modal.info?.offerId)

    if (success) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })

      onUpdateOfferStatus(modal.info?.offerId, 'archived')

      handleClose()
      return
    }
    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <Modal.Root open={modal.id === Modals.ARCHIVE_OFFER} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />

        <Modal.Content className='gap-1'>
          <Modal.Title>{t('title')}</Modal.Title>

          <div className='mt-8 flex justify-between gap-4'>
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className='w-full min-w-[160px] max-w-[160px]'
                size='large'
                variant='outlined'
              >
                {t('cancel')}
              </Button>
            </Modal.Cancel>

            <Modal.Action>
              <Button
                size='large'
                className={cn('w-full min-w-[160px] max-w-[160px]')}
                colorScheme='red'
                onClick={archiveOffer}
              >
                {product.archiveOffer.isLoading ? <Spinner className="w-5 h-5" /> : t('archive')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
