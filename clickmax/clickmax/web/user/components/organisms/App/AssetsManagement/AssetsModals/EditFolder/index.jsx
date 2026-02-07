'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Icons, Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useState } from 'react'
import { useErrors } from '@/hooks'
import { cn } from '@/utils/classnames'
import { Modal, Button, Input, Label } from '@clickmax/ui'
import { assetsActions } from '@/store/ducks/assets'

export default function EditFolder () {
  const t = useTranslations('ProjectSetting.Assets.Modals.EditFolder')
  const [name, setName] = useState('')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    assets: { editFolder },
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
  }

  const editFolderAction = async () => {
    const { error } = await globalActions.assets.editFolder({
      id: info.id,
      payload: { name }
    })

    if (error) {
      globalActions.toast.open({
        type: 'error',
        description: getMessage(error?.code, error?.field),
      })
      handleClose()
    }

    globalActions.toast.open({
      title: t('Toast.title'),
      description: t('Toast.description'),
      type: 'success',
    })

    if (info?.folderId) {
      assetsActions.showFolder({ id: info?.folderId })
    } else {
      assetsActions.listAllFolders({ projectId: info?.projectId })
    }
    handleClose()
  }

  return (
    <Modal.Root open={id === Modals.EDIT_FOLDER} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.FolderEdit width={40} height={40} className='w-10 h-10' />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description className='font-medium'>{t('description')}</Modal.Description>
          <div className="w-full mt-8">
            <Modal.Description asChild>
              <Label htmlFor="name" className='font-medium'>
              {t('name')}{' '}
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
                  'hover:bg-gray-100': editFolder.isLoading
                })}
                colorScheme='primary'
                disabled={editFolder.isLoading}
                onClick={editFolderAction}>
                {editFolder.isLoading ? <Spinner className="w-5 h-5" /> : t('edit')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
