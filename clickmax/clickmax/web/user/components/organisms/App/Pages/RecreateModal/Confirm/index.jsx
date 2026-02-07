'use client'

import { Modal } from '@/components/molecules'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { Button } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useParams } from 'next/navigation'
import { Modals } from '@/constants'
import { useErrors } from '@/hooks'
import { useTranslations } from 'next-intl'

export default function ConfirmModal () {
  const t = useTranslations('Pages.Modal')

  const { projectSlug } = useParams()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    modal: { id, info },
    page: { recreate: { selectedTemplate } }
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  async function handleClick () {
    if (!selectedTemplate?.id) {
      return
    }

    const { ok, error } = await globalActions.page.recreate({
      projectSlug,
      pageSlug: info.pageSlug,
      templateId: selectedTemplate.id === 'blank'
        ? undefined
        : selectedTemplate.id
    })

    if (ok) {
      globalActions.toast.open({ title: t('Toast.title'), description: t('Toast.description'), type: 'success' })
      handleClose()
      globalActions.page.setRefetch()
      globalActions.funnelEditor.setRefetch()

      return
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <Modal open={id === Modals.CONFIRM_RECREATE_PAGE} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[440px]">
        <Modal.Title>{t('title')}</Modal.Title>
        <Modal.Subtitle>
        {t('subtitle')}
        </Modal.Subtitle>

        <Modal.Footer>
          <Button
            className="btn btn-red"
            onClick={handleClick}
          >
            {t('save')}
          </Button>
          <Button className="btn btn-outlined" onClick={handleClose}>
          {t('cancel')}
          </Button>
        </Modal.Footer>
      </Modal.Body>
    </Modal>
  )
}
