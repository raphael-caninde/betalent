'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal, Button } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useErrors } from '@/hooks'
import Link from 'next/link'
import { Icons } from '@/components/atoms'

export default function ArchiveModal () {
  const t = useTranslations('Automations.Archive')
  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
  }

  const handleArchive = async () => {
    const { isSuccess, error } = await globalActions.workflow.archive({ flowId: info.flowId })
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
    <Modal.Root open={id === Modals.ARCHIVE_MODAL} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <Icons.Archive />
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description className='font-medium'>{t('subtitle')}</Modal.Description>
          <div className="w-full mt-8">
            <Modal.Description className='font-medium'>
              {t('linkLabel')}
              <Link href='https://clickmax.elevio.help/' className='underline text-[#3D558A] font-medium' target='_blank'>
                {t('link')}
              </Link>
            </Modal.Description>
          </div>
          <div className='mt-8 flex justify-between gap-4'>
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className='w-full min-w-[160px] max-w-[160px] font-semibold'
                size='large'
                variant='outlined'
                >
                {t('cancel')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size='large'
                className={cn('w-full min-w-[160px] max-w-[160px] font-semibold text-white')}
                colorScheme='red'
                onClick={handleArchive}>
                {t('archive')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
