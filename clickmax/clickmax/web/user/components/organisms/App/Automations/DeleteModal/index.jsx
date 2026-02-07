'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { useState } from 'react'
import { removeWhitespaces } from '@/utils/formats'
import { Modal, Button, Icons, Input, Label } from '@clickmax/ui'
import { cn } from '@/utils/classnames'
import { useErrors } from '@/hooks'

export default function DeleteModal () {
  const t = useTranslations('Automations.Delete')
  const [name, setName] = useState('')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
  }

  const handleDelete = async () => {
    const { isSuccess, error } = await globalActions.workflow.delete(info.flowId)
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
    <Modal.Root open={id === Modals.DELETE_AUTOMATIONS} onOpenChange={handleClose}>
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
                '{removeWhitespaces(info?.name)}'
              </span>{' '}
              {t('title2')}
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
                  'hover:bg-gray-100': removeWhitespaces(name) !== removeWhitespaces(info?.name)
                })}
                colorScheme='red'
                disabled={removeWhitespaces(name) !== removeWhitespaces(info?.name)}
                onClick={handleDelete}>
                {t('delete')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
