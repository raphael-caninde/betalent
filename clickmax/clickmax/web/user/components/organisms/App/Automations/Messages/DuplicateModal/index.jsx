'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal, Button, Icons } from '@clickmax/ui'
import { modalActions } from '@/store/ducks/modal'

export default function DuplicateModal () {
  const t = useTranslations('Messages.Duplicate')

  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
  }

  const handleDuplicate = async () => {
    const { isSuccess } = await globalActions.message.duplicate({ messageId: info.id })
    if (isSuccess) {
      handleClose()
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      return
    }
    handleClose()
    globalActions.toast.open({ type: 'error' })
  }

  return (
    <Modal.Root open={id === Modals.DUPLICATE_MESSAGE} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.CheckCircleOutline />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description>{t('subtitle1')}</Modal.Description>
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
                className='w-full min-w-[160px] max-w-[160px]'
                onClick={handleDuplicate}>
                {t('duplicate')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
