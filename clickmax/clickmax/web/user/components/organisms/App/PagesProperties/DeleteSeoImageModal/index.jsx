'use client'

import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'
import { useSnapshot } from 'valtio'

import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { globalActions, globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { useErrors } from '@/hooks'

export default function DeleteSeoImage () {
  const t = useTranslations('PagesProperties.Data.Seo')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    page: { remove },
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const removeImage = async () => {
    const { isSuccess, error } = await globalActions.page.deleteSeoImage({ projectSlug: info?.projectSlug, pageSlug: info?.pageSlug })
    if (isSuccess) {
      triggerGTagEvent('click', {
        event_label: 'CTA remover',
        event_category: 'pages',
      })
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
    <Modal open={id === Modals.DELETE_SEO_IMAGE} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[440px]">
        <Modal.Title>{t('title')}</Modal.Title>
        <Modal.Subtitle>{t('subtitle')}</Modal.Subtitle>
        <Modal.Footer>
          <Button
            size="large"
            className="w-full min-w-[160px] max-w-[160px]"
            colorScheme="red"
            onClick={removeImage}
            isLoading={remove.isLoading}
          >
            {t('delete')}
          </Button>
          <Button
            className="w-full min-w-[160px] max-w-[160px]"
            variant="outlined"
            size="large"
            onClick={handleClose}
          >
            {t('cancel')}
          </Button>
        </Modal.Footer>
      </Modal.Body>
    </Modal>
  )
}
