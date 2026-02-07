'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useState } from 'react'
import { removeWhitespaces } from '@/utils/formats'
import { useErrors } from '@/hooks'
import { Modal, Button, Icons, Input, Label } from '@clickmax/ui'
import { cn } from '@/utils/classnames'

export default function UnlinkModal () {
  const t = useTranslations('Domains.Unlink')
  const [name, setName] = useState('')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    modal: { id, info },
    domain: { remove },
  } = useSnapshot(globalStore)

  const handleClose = () => modalActions.close()

  const unlinkDomain = async () => {
    const { isSuccess, error } = await globalActions.domain.edit({ domainId: info.domainId, pageId: info.pageId, projectId: null })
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
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
    }
  }

  return (
    <Modal.Root open={id === Modals.UNLINK_DOMAIN} onOpenChange={handleClose}>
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
              {t('text1')}{' '}
              <span className="font-bold text-sm leading-5 whitespace-pre-wrap break-words">
                '{removeWhitespaces(info?.name)}'
              </span>{' '}
              {t('text2')}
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
                  'hover:bg-gray-100': removeWhitespaces(name) !== removeWhitespaces(info?.name) || remove.isLoading
                })}
                colorScheme='red'
                disabled={removeWhitespaces(name) !== removeWhitespaces(info?.name) || remove.isLoading}
                onClick={unlinkDomain}>
                {remove.isLoading ? <Spinner className="w-5 h-5" /> : t('unlink')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
