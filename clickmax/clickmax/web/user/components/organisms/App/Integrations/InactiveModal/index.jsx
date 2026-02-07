'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { Modal, Button, Icons } from '@clickmax/ui'

export default function InactiveModal () {
  const t = useTranslations('Integrations.Inactive')
  const { modal: { id, info }, integration: { edit } } = useSnapshot(globalStore)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const payload = {
    active: false,
    integrationId: info?.id,
    type: info?.type,
  }

  const handleClose = () => {
    triggerGTagEvent('click', {
      event_label: 'CTA fechar',
      event_category: 'webhooks',
    })
    modalActions.close()
  }

  const inactiveFunnel = async () => {
    const { isSuccess, error } = await globalActions.integration.edit(payload)
    if (isSuccess) {
      triggerGTagEvent('click', {
        event_label: 'CTA inativar',
        event_category: 'webhooks',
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
    <Modal.Root open={id === Modals.INACTIVE_WEBHOOK} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Minus />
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
                colorScheme='red'
                className='w-full min-w-[160px] max-w-[160px]'
                disabled={edit.isLoading}
                onClick={inactiveFunnel}>
                {edit.isLoading ? <Spinner className="w-5 h-5" /> : t('inactive')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
