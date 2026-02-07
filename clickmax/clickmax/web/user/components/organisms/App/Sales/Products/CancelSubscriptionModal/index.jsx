'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Icons, Spinner } from '@/components/atoms'
import { useState } from 'react'
import { globalActions, globalStore } from '@/store'
import { removeWhitespaces } from '@/utils/formats'
import { useErrors } from '@/hooks'
import { Modal, Button, Input, Label } from '@clickmax/ui'
import { cn } from '@/utils/classnames'

export default function CancelSubscriptionModal () {
  const t = useTranslations('Sales.Products.CancelSubscription')
  const [name, setName] = useState('')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { modal, sales: { cancelSubscription } } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const refundSale = async () => {
    const { isSuccess, error } = await globalActions.sales.cancelSubscription({
      id: modal.info?.id,
      cancelSubscriptionBody: {}
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success'
      })
      handleClose()
      return
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <Modal.Root open={modal.id === Modals.CANCEL_SUBSCRIPTION} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Refund className='stroke-black-base' />
          </div>
          <Modal.Title className='text-[22px] font-semibold'>{t('title')}</Modal.Title>
          <Modal.Description className='text-sm font-medium max-w-[289px]'>{t('subtitle')}</Modal.Description>
          <div className="w-full mt-8">
            <Modal.Description asChild>
              <Label htmlFor="name">
                {t('title1')}{' '}
                <span className="font-bold text-sm leading-5 whitespace-pre-wrap break-words">
                  '{removeWhitespaces(modal.info?.name)}'
                </span>
                {' '}{t('title2')}
              </Label>
            </Modal.Description>
            <Input.Field
              id="name"
              className="mt-4"
              placeholder={t('inputPlaceholder')}
              onChange={e => setName(e.target.value)}
            />
          </div>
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
                  'hover:bg-gray-100': removeWhitespaces(name) !== removeWhitespaces(modal.info?.name) || cancelSubscription.isLoading
                })}
                colorScheme='red'
                disabled={removeWhitespaces(name) !== removeWhitespaces(modal.info?.name) || cancelSubscription.isLoading}
                onClick={refundSale}
                >
                {cancelSubscription.isLoading ? <Spinner className="w-5 h-5" /> : t('confirm')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
