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
import { cn } from '@/utils/classnames'
import { Modal, Button, Icons, Input, Label } from '@clickmax/ui'
import { useParams, useRouter } from 'next/navigation'

export default function DeleteFolder () {
  const t = useTranslations('ProjectSetting.Assets.Modals.DeleteFolder')
  const [name, setName] = useState('')

  const errorMessages = useTranslations('Error')
  const router = useRouter()

  const { projectSlug, folderId } = useParams()

  const { getMessage } = useErrors(errorMessages)

  const {
    assets: { deleteFolder },
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    if (folderId) {
      router.push(`/projects/${projectSlug}/assets`)
      modalActions.close()
      return
    }

    globalActions.assets.listAllFolders({ projectId: info?.projectId })
    modalActions.close()
  }

  const removeFolder = async () => {
    const { isSuccess, error } = await globalActions.assets.deleteFolder({
      id: info?.id,
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  return (
    <Modal.Root open={id === Modals.DELETE_FOLDER} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Dump />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description className='font-medium'>{t('subtitle')}</Modal.Description>
          <div className="w-full mt-8">
            <Modal.Description asChild>
              <Label htmlFor="name" className='font-medium'>
              {t('text1')}{' '}
              <span className="font-medium text-sm leading-5 whitespace-pre-wrap break-words">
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
                  'hover:bg-gray-100': removeWhitespaces(name) !== removeWhitespaces(info?.name) || deleteFolder.isLoading
                })}
                colorScheme='red'
                disabled={removeWhitespaces(name) !== removeWhitespaces(info?.name) || deleteFolder.isLoading}
                onClick={removeFolder}>
                {deleteFolder.isLoading ? <Spinner className="w-5 h-5" /> : t('delete')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
