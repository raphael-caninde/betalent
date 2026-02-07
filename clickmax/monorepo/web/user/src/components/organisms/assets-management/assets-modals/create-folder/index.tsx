import { Button, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import useRouterHook from '@/hook/use-router'
import { useSheet } from '@/hook/use-sheet'
import { useCreateFolderMutation } from '@/services/editor/use-editor-mutation'
import { appToast } from '@/shared/ui/toast'

export const CreateFolderModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets.Modals.CreateFolder', {
    returnObjects: true,
  })

  const { projectId } = useRouterHook()

  const [name, setName] = useState('')

  const { mutateAsync: createFolder, isPending } = useCreateFolderMutation()

  const createNewFolder = async () => {
    await createFolder(
      {
        projectId,
        name,
      },
      {
        onSuccess: () => {
          appToast.success({
            title: t.Toast.title,
            description: t.Toast.description,
          })
          close()
          return
        },
      },
    )
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <Icons.FolderLines />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description className="font-medium">{t.description}</Modal.Description>
          <div className="mt-8 w-full">
            <Modal.Description asChild>
              <Label htmlFor="name">{t.name}</Label>
            </Modal.Description>
            <Input.Field
              id="name"
              className="mt-4"
              placeholder={t.placeholder}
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
                disabled={isPending || name?.length === 0}
                isLoading={isPending}
                onClick={() => void createNewFolder()}
              >
                {t.create}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
