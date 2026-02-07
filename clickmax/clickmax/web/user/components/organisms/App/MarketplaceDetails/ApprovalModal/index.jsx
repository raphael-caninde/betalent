'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal, Button } from '@clickmax/ui'
import { useRouter } from 'next/navigation'

export default function ApprovalModal () {
  const t = useTranslations('RegisterAffiliate.ApprovalModal')
  const router = useRouter()

  const { modal } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const goBack = () => {
    handleClose()
    router.push('/marketplace')
  }

  const goDashboardProject = () => {
    handleClose()

    router.push('/projects/affiliated')
  }

  return (
    <Modal.Root open={modal.id === Modals.APPROVAL_MODAL} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-6 w-full max-w-[512px]'>
          <img src='/images/marketplace/gift.png' className='min-w-[200px]' />
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description>{t('description')}</Modal.Description>
          <div className='mt-8 flex justify-between gap-4'>
            <Modal.Cancel>
              <Button
                onClick={goBack}
                className='min-w-[197px]'
                size='large'
                variant='outlined'
              >
                {t('back')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size='large'
                className={'min-w-[197px]'}
                onClick={goDashboardProject}
              >
                {t('view')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
