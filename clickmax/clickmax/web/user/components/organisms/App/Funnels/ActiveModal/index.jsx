'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { Modal, Button, Icons } from '@clickmax/ui'

export default function ActiveModal () {
  const t = useTranslations('Funnels.Active')
  const { funnel, modal } = useSnapshot(globalStore)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const payload = {
    projectSlug: modal.info?.projectSlug,
    funnelPath: modal.info?.path,
    ...modal.info,
    active: true,
    publishTemplate: modal.info?.template
  }

  const handleClose = () => {
    triggerGTagEvent('click', {
      event_label: 'CTA Cancelar',
      event_category: 'funnel',
    })
    globalActions.modal.close()
  }

  const activeFunnel = async () => {
    const { isSuccess, error } = await globalActions.funnel.edit(payload)
    if (isSuccess) {
      triggerGTagEvent('click', {
        event_label: 'CTA ativar',
        event_category: 'funnel',
      })
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()
      return
    }
    if (!isSuccess) {
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
    }
  }

  return (
    <Modal.Root open={modal.id === Modals.ACTIVE_FUNNEL} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.CheckCircleOutline />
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
                className='w-full min-w-[160px] max-w-[160px]'
                disabled={funnel.edit.isLoading}
                onClick={activeFunnel}>
                {funnel.edit.isLoading
                  ? (
                  <Spinner className="w-5 h-5" />
                    )
                  : (
                      t('active')
                    )}
                </Button>
              </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
