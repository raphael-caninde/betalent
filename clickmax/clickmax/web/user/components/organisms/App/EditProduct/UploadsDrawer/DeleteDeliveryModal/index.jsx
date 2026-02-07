'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { Modal, Button, Icons } from '@clickmax/ui'
import { cn } from '@/utils/classnames'

export default function DeleteDeliveryModal () {
  const t = useTranslations('EditProduct.DeleteDeliveyModal')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { product, modal } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const deleteDelivery = async () => {
    const { isSuccess, error } = await globalActions.product.deleteDeliverable(modal.info?.id)

    if (isSuccess) {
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
    <Modal.Root open={modal.id === Modals.DELETE_DELIVERY} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Dump />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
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
                  'hover:bg-gray-100': product.remove.isLoading
                })}
                colorScheme='red'
                disabled={product.remove.isLoading}
                onClick={deleteDelivery}
                data-cy="delete-project-button">
                {product.remove.isLoading ? <Spinner className="w-5 h-5" /> : t('delete')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
