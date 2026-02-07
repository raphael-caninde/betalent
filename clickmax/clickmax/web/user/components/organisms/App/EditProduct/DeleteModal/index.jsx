'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { useState } from 'react'
import { globalActions, globalStore } from '@/store'
import { removeWhitespaces } from '@/utils/formats'
import { useErrors } from '@/hooks'
import { Modal, Button, Icons, Input, Label } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useParams, useRouter } from 'next/navigation'

export default function DeleteFileModal () {
  const t = useTranslations('Product.Delete')
  const [name, setName] = useState('')
  const router = useRouter()
  const { projectSlug } = useParams()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { product, modal } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const deleteProduct = async () => {
    const { isSuccess, error } = await globalActions.product.deleteOffer(modal.info?.productId)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()

      router.push(`/projects/${projectSlug}/edit/dashboard`)
      return
    }
    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <Modal.Root open={modal.id === Modals.DELETE_PRODUCT} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Dump />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description>{t('subtitle')}</Modal.Description>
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
              data-cy="delete-project-input"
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
                  'hover:bg-gray-100': removeWhitespaces(name) !== removeWhitespaces(modal.info?.name) || product.remove.isLoading
                })}
                colorScheme='red'
                disabled={removeWhitespaces(name) !== removeWhitespaces(modal.info?.name) || product.remove.isLoading}
                onClick={deleteProduct}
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
