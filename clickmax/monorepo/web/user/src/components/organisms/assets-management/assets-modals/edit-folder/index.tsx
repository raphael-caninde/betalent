import { Button, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import type { Folder } from '@/services/editor/editor-contracts'
import { useEditFolderMutation } from '@/services/editor/use-editor-mutation'
import { appToast } from '@/shared/ui/toast'

export const EditFolderModal = NiceModal.create(({ item }: { item: Folder }) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets.Modals.EditFolder', {
    returnObjects: true,
  })

  const [name, setName] = useState('')

  const { mutateAsync: editFolder, isPending: isPendingEditFolder } = useEditFolderMutation()

  const editFolderAction = async () => {
    await editFolder(
      {
        id: item.id,
        name,
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
        },
      },
    )
    close()
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <Icons.FolderEdit width={40} height={40} className="h-10 w-10" />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description className="font-medium">{t.description}</Modal.Description>
          <div className="mt-8 w-full">
            <Modal.Description asChild>
              <Label htmlFor="name" className="font-medium">
                {t.name}{' '}
              </Label>
            </Modal.Description>
            <Input.Field
              id="name"
              className="mt-4"
              placeholder={t.inputPlaceholder}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button
                onClick={close}
                className="w-full min-w-[160px] max-w-[160px]"
                size="large"
                variant="outlined"
              >
                {t.cancel}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size="large"
                className="w-full min-w-[160px] max-w-[160px]"
                colorScheme="primary"
                disabled={isPendingEditFolder}
                isLoading={isPendingEditFolder}
                onClick={() => void editFolderAction()}
              >
                {t.edit}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
