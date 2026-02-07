'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { useState } from 'react'
import buildPayload from '@/utils/buildPayload'
import { useTranslations } from 'next-intl'
import { Modal, Button, Icons } from '@clickmax/ui'

export default function ConnectResellerClub () {
  const t = useTranslations('DomainSetting.Details.ConnectReseller')

  const { modal } = useSnapshot(globalStore)

  const [isLoading, setIsLoading] = useState(false)

  const handleClose = () => globalActions.modal.close()

  async function handleClick () {
    setIsLoading(true)

    const response = await globalActions.domain.connectResellerClub(modal.info.domain.id)

    handleClose()

    if (response.ok) {
      globalActions.toast.open({ title: t('Toast.title'), description: t('Toast.description'), type: 'success' })

      const keys = ['column', 'order', 'projectId', 'origin', 'status']

      globalActions.domain.listAll(buildPayload(keys, null))
    } else {
      globalActions.toast.open({ type: 'error' })
    }

    setIsLoading(false)
  }

  return (
    <Modal.Root open={modal.id === Modals.CONNECT_RESELLER_CLUB} onOpenChange={handleClose}>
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
                disabled={isLoading}
                onClick={handleClick}
              >
                {t('confirm')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
