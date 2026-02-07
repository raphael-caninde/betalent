'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { Modal, Button, Icons } from '@clickmax/ui'
import { cn } from '@/utils/classnames'

export default function DeleteEmailModal () {
  const t = useTranslations('Domains.DeleteEmail')

  const {
    modal: { id, info },
    emailSettings: { remove },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const deleteEmailDomain = async () => {
    const { isSuccess } = await globalActions.emailSettings.removeEmailDomain({ domainId: info.domainId })
    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()

      return
    }
    if (!isSuccess) {
      globalActions.toast.open({ type: 'error' })
    }
  }

  return (
    <Modal.Root open={id === Modals.DELETE_DOMAIN_EMAIL} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Domains />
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
                className={cn('w-full min-w-[160px] max-w-[160px]', {
                  'hover:bg-gray-100': remove.isLoading
                })}
                colorScheme='red'
                disabled={remove.isLoading}
                onClick={deleteEmailDomain}>
                {remove.isLoading ? <Spinner className="w-5 h-5" /> : t('delete')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
