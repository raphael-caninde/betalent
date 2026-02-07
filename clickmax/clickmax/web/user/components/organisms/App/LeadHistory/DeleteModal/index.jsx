'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { Modal, Button, Icons } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { leadsActions } from '@/store/ducks/leads'

export default function DeleteModal () {
  const t = useTranslations('LeadHistory.Body.Modal.Delete')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    tags: { removeTagFromLeads },
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const deleteTag = async () => {
    const removeTagFromLeadsBody = {
      leadIds: [info.leadId]
    }

    const { isSuccess, error } = await globalActions.tags.removeTagFromLeads({ tagId: info.tagId, removeTagFromLeadsBody })
    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      globalActions.tags.listAll()
      leadsActions.show(info.leadId)
      handleClose()

      return
    }

    if (error.code === '23503') {
      globalActions.toast.open({ type: 'error', description: errorMessages('Codes.FORBIDDEN_DELETE') })
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <Modal.Root open={id === Modals.REMOVE_TAG} onOpenChange={handleClose}>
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
                disabled={removeTagFromLeads.isLoading}
                onClick={deleteTag}>
                {removeTagFromLeads.isLoading ? <Spinner className="w-5 h-5" /> : t('delete')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
