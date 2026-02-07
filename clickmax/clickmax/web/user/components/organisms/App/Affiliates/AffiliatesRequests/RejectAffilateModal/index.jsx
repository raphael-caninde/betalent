'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal, Button, Icons } from '@clickmax/ui'
import { useErrors } from '@/hooks'

export default function RejectAffilateModal () {
  const t = useTranslations('AffiliatesRequests')
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    modal: { id, info },
    marketplace
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const rejectAffiliate = async () => {
    const { isSuccess, error } = await globalActions.marketplace.updateApprovalStatus({ affiliateId: info?.affiliate?.affiliateId, newStatus: 'refused', projectId: info?.affiliate?.projectId })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.titleReject'),
        description: t('Toast.subtitleReject'),
        type: 'success',
      })
      handleClose()
      return
    }

    handleClose()
    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  return (
    <Modal.Root open={id === Modals.REJECT_AFFILIATE} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Dump />
          </div>
          <Modal.Title>{t('modal.titleReject')}</Modal.Title>
          <Modal.Description>{t('modal.subtitleReject')}</Modal.Description>
          <div className='mt-8 flex justify-between gap-4'>
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className='w-full min-w-[160px] max-w-[160px]'
                size='large'
                variant='outlined'
                >
                {t('modal.cancel')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size='large'
                className='w-full min-w-[160px] max-w-[160px]'
                colorScheme='red'
                disabled={marketplace.updateApprovalStatus.isLoading}
                isLoading={marketplace.updateApprovalStatus.isLoading}
                onClick={rejectAffiliate}>
                {t('modal.reject')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
