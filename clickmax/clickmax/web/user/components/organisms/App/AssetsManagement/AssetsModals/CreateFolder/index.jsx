'use client'

import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { cn } from '@/utils/classnames'
import { Button, Input, Label, Modal, Spinner } from '@clickmax/ui'
import { Icons } from '@/components/atoms'
import { useState } from 'react'

export default function CreateFolder () {
  const t = useTranslations('ProjectSetting.Assets.Modals.CreateFolder')

  const [name, setName] = useState('')

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const {
    assets: { createFolder },
    modal: { id, info },
  } = useSnapshot(globalStore)

  const handleClose = () => {
    modalActions.close()
  }

  const createNewFolder = async () => {
    const { isSuccess, error } = await globalActions.assets.createFolder({
      projectId: info?.projectId,
      name,
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      globalActions.assets.listAllFolders({ projectId: info?.projectId })
      handleClose()
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  return (
    <Modal.Root open={id === Modals.CREATE_FOLDER} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <Icons.FolderLines />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description className='font-medium'>{t('description')}</Modal.Description>
          <div className="w-full mt-8">
            <Modal.Description asChild>
              <Label htmlFor="name">{t('name')}</Label>
            </Modal.Description>
            <Input.Field
              id="name"
              className="mt-4"
              placeholder={t('placeholder')}
              onChange={e => setName(e.target.value)}
            />
          </div>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className="w-full min-w-[160px] max-w-[160px]"
                size="large"
                variant="outlined"
              >
                {t('cancel')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size="large"
                className={cn('w-full min-w-[160px] max-w-[160px]', {
                  'hover:bg-gray-100': createFolder.isLoading || name?.length === 0,
                })}
                colorScheme="primary"
                disabled={createFolder.isLoading || name?.length === 0}
                onClick={createNewFolder}
              >
                {createFolder.isLoading
                  ? (
                  <Spinner className="w-5 h-5" />
                    )
                  : (
                      t('create')
                    )}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
