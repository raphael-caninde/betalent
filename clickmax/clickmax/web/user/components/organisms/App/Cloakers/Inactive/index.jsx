import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { Modal, Button, Icons } from '@clickmax/ui'

export default function Inactive () {
  const t = useTranslations('Cloakers.Inactive')
  const { modal: { id, info } } = useSnapshot(globalStore)

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const handleClose = () => {
    triggerGTagEvent('click', {
      event_label: 'CTA Cancelar',
      event_category: 'cloakers',
    })
    modalActions.close()
  }

  const inactiveCloaker = async () => {
    const { isSuccess, error } = await globalActions.cloaker.edit({ projectSlug: info.projectSlug, cloakerRoute: info.route, ...info, active: false })

    if (isSuccess) {
      triggerGTagEvent('click', {
        event_label: 'CTA inativar',
        event_category: 'cloakers',
      })
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success'
      })
      handleClose()
      return
    }
    if (!isSuccess) {
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
    }
  }

  return (
    <Modal.Root open={id === Modals.INACTIVE_CLOAKER} onOpenChange={handleClose}>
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
                onClick={inactiveCloaker}>
                {t('inactive')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
