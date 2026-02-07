'use client'

import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Button, Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'

export default function DeleteCard () {
  const t = useTranslations('Profile.Payments.Delete')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    checkout: { deleteCreditCard: { isLoading } },
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const deleteCreditCard = async () => {
    const { isSuccess, error } = await globalActions.checkout.deleteCreditCard(info.cardId)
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
    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <Modal open={id === Modals.DELETE_CREDIT_CARD} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[440px]">
        <Modal.Title>{t('title')}</Modal.Title>
        <Modal.Subtitle>{t('subtitle')}</Modal.Subtitle>
        <Modal.Footer>
          <Button
            className="btn btn-red min-w-[100px]"
            onClick={deleteCreditCard}
          >
            {isLoading ? <Spinner className="w-5 h-5" /> : t('delete')}
          </Button>
          <Button className="btn btn-outlined min-w-[100px]" onClick={handleClose}>
            {t('cancel')}
          </Button>
        </Modal.Footer>
      </Modal.Body>
    </Modal>
  )
}
