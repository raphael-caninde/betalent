'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal, Button } from '@clickmax/ui'
import { useRouter } from 'next/navigation'

export default function InactivatedModal () {
  const t = useTranslations('Project.Inactivated')
  const { modal } = useSnapshot(globalStore)
  const route = useRouter()

  const handleClose = () => globalActions.modal.close()

  const goToMarketplace = () => {
    handleClose()
    route.push('/marketplace')
  }

  return (
    <Modal.Root open={modal.id === Modals.INACTIVE_PROJECT_MODAL} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-6 w-full max-w-[512px]'>
          <img src='/images/affiliates/alert.png' className='min-w-[200px]' />
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description className='max-w-[312px] text-sm font-medium text-gray-500'>{t('description')}</Modal.Description>
          <div className='mt-8 flex justify-between gap-4'>
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className='min-w-[197px]'
                size='large'
                variant='outlined'
              >
                {t('back')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size='large'
                className={'min-w-[197px]'}
                onClick={goToMarketplace}
              >
                  {t('marketplace')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
