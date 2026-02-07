'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal, Button, Icons } from '@clickmax/ui'
import Link from 'next/link'

export default function ModalWaller () {
  const t = useTranslations('Profile.DeleteAccount.ModalWaller')

  const { modal } = useSnapshot(globalStore)

  const handleClose = () => {
    globalActions.modal.close()
  }

  return (
    <Modal.Root open={modal.id === Modals.MODAL_WALLET} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <Icons.Leads width={42} height={42} />
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description>{t('description')}</Modal.Description>
            <div className='mt-8 flex justify-between gap-4'>
              <Modal.Cancel>
                <Button
                  onClick={handleClose}
                  className='min-w-[160px]'
                  variant='outlined'
                >
                  {t('cancel')}
                </Button>
              </Modal.Cancel>
              <Button
                type='button'
                asChild
                className='min-w-[160px] flex justify-center'
              >
                <Link href='/profile/wallet' >
                  {t('view')}
                </Link>
              </Button>
            </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
