'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal, Button, Icons } from '@clickmax/ui'
import { cn } from '@/utils/classnames'

export default function DeleteModal () {
  const t = useTranslations('Messages.Delete')

  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
  }

  const handleDelete = async () => {
    const { isSuccess } = await globalActions.message.delete({ messageId: info?.id })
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
    <Modal.Root open={id === Modals.DELETE_MESSAGE} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Dump />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description>{t('subtitle')}</Modal.Description>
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
                onClick={handleDelete}>
                {t('delete')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
