'use client'

import { Modal, Button, Icons } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

import { globalActions, globalStore } from '@/store'
import { Modals } from '@/constants'
import { useErrors } from '@/hooks'

export default function DuplicateModal () {
  const t = useTranslations('Automations.Duplicate')
  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const handleClose = () => globalActions.modal.close()

  const handleDuplicate = async () => {
    const { isSuccess, error } = await globalActions.workflow.duplicate({ flowId: info.id })
    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()
      return
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <Modal.Root open={id === Modals.DUPLICATE_AUTOMATIONS} onOpenChange={handleClose}>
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
