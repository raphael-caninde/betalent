'use client'

import { useSnapshot } from 'valtio'
import { Modal, TemplatesForm } from '@/components/molecules'
import { globalActions, globalStore } from '@/store'
import ChangePageTemplates from './Templates'
import { cn } from '@/utils/classnames'
import { Modals } from '@/constants'
import { useEffect } from 'react'
import { useParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useErrors } from '@/hooks'

export default function ChangePage () {
  const {
    modal,
    funnelEditor: { changePage: { isTemplateMode, selectedTemplate } }
  } = useSnapshot(globalStore)

  const { projectSlug } = useParams()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const handleClose = () => {
    globalActions.modal.close()
    globalStore.funnelEditor.isSuccess = false
    globalStore.page.create.isSuccess = false
  }

  const open = modal.id === Modals.CHANGE_PAGE

  useEffect(() => {
    if (open) {
      globalActions.funnelEditor.setChangePage({ isTemplateMode: true, selectedTemplate: null })
    }
  }, [open])

  const onSucessSubmit = async (data) => {
    const { isSuccess: pageSuccessfullyCreated, response: createdPage, error } = await globalActions.page.create({
      projectSlug,
      ...data,
      imageUrl: selectedTemplate.imageUrl
    })

    if (!pageSuccessfullyCreated) {
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })

      return
    }

    const { isSuccess: funnelSuccessfullySaved } = await globalActions.funnelEditor.changeNode({ pageId: createdPage.id })

    if (!funnelSuccessfullySaved) {
      globalActions.toast.open({ type: 'error' })
    }
  }

  return (
    <Modal open={open} onOpenChange={e => e}>
      <Modal.Body
        className={
          cn('z-[110]',
            isTemplateMode || (selectedTemplate?.id && selectedTemplate?.id !== 'blank') ? 'sm:w-[90%] sm:max-w-[1198px] max-h-[717px]' : 'sm:max-w-2xl max-h-[680px]',
            '!p-0 relative h-[80vh]'
          )
        }
      >
        {isTemplateMode ? <ChangePageTemplates handleClose={handleClose} /> : <TemplatesForm handleClose={handleClose} onSucessSubmit={onSucessSubmit} isChangePage/>
        }
      </Modal.Body>
    </Modal>
  )
}
