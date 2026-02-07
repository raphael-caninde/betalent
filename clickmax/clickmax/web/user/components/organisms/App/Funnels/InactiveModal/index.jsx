'use client'

// import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions, modalStore } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { funnelStore } from '@/store/ducks/funnel'
import { globalActions } from '@/store'
import { useErrors } from '@/hooks'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { Modal, Button, Icons } from '@clickmax/ui'

export default function InactiveModal () {
  const t = useTranslations('Funnels.Inactive')
  const { id, info } = useSnapshot(modalStore)
  const { edit } = useSnapshot(funnelStore)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const payload = {
    projectSlug: info?.projectSlug,
    funnelPath: info?.path,
    ...info,
    active: false,
    publishTemplate: info?.template
  }

  const handleClose = () => {
    triggerGTagEvent('click', {
      event_label: 'CTA Cancelar',
      event_category: 'funnel',
    })
    modalActions.close()
  }

  const inactiveFunnel = async () => {
    const { isSuccess, error } = await globalActions.funnel.edit(payload)
    if (isSuccess) {
      triggerGTagEvent('click', {
        event_label: 'CTA inativar',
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
    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <Modal.Root open={id === Modals.INACTIVE_FUNNEL} onOpenChange={handleClose}>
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
