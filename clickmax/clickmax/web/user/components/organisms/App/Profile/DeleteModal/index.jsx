'use client'

import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Button, Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'

export default function DeleteImage () {
  const t = useTranslations('Profile.Delete')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    user: { remove },
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const removeImage = async () => {
    const { isSuccess, error } = await globalActions.user.delete({
      userId: info.userId,
    })
    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.removeImage.title'),
        description: t('Toast.removeImage.description'),
        type: 'success',
      })
      handleClose()
      return
    }
    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <Modal open={id === Modals.DELETE_IMAGE} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[440px]">
        <Modal.Title>{t('title')}</Modal.Title>
        <Modal.Subtitle>{t('subtitle')}</Modal.Subtitle>
        <Modal.Footer>
          <Button
            className="btn btn-red"
            onClick={removeImage}
          >
            {remove.loading ? <Spinner className="w-5 h-5" /> : t('delete')}
          </Button>
          <Button className="btn btn-outlined" onClick={handleClose}>
            {t('cancel')}
          </Button>
        </Modal.Footer>
      </Modal.Body>
    </Modal>
  )
}
