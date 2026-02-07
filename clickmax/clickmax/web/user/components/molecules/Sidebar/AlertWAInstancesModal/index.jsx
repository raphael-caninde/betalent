'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal, Icons as IconDs, Button } from '@clickmax/ui'

export const hideAlertStorageKey = 'hideModalAlertWAInstances'

export default function AlertWAInstancesModal () {
  const t = useTranslations('AlertWhatsAppInstancesModal')
  const { modal } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const handleDontShowAgain = () => {
    localStorage.setItem(hideAlertStorageKey, 'true')
    handleClose()
  }

  return (
    <Modal.Root open={modal.id === Modals.ALERT_WA_INSTANCES_MODAL} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={() => handleClose()} />
        <Modal.Content className='gap-8 px-12 py-10 flex max-w-[90%] w-[800px] items-start bg-white'>
          <Modal.Cancel className='absolute top-10 right-10'>
            <div className='w-6 h-6 flex justify-center items-center rounded-full leading-none'>
              <IconDs.Close />
            </div>
          </Modal.Cancel>
          <div className='w-full flex flex-col'>
            <p className='flex flex-col gap-[10px] text-gray-900 text-sm leading-[150%] pt-5'>
              {t('title')}
              <span className='mt-5'>{t('description')} <a className='text-primary-800' href="mailto:suporte@clickmax.io">suporte@clickmax.io</a></span>
              <span>{t('description2')}</span>
              <span className='mt-5'>{t('description3')} <br/>{t('description4')}</span>
            </p>
            <Button onClick={handleDontShowAgain} className='mt-10 w-full md:w-auto'>
              {t('doNotShowAgain')}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root >
  )
}
