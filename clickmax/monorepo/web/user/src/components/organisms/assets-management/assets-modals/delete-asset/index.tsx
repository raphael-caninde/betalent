import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import type { Assets } from '@/services/editor/editor-contracts'
import { useDeleteAssetMutation } from '@/services/editor/use-editor-mutation'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/format-remove-whites-spaces'

export const DeleteAssetModal = NiceModal.create(({ item }: { item: Assets }) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('ProjectSetting.Assets.Modals.DeleteAsset', {
    returnObjects: true,
  })
  const [confirmName, setConfirmName] = useState('')

  const { mutateAsync: deleteAsset, isPending } = useDeleteAssetMutation()

  const removeAsset = async () => {
    await deleteAsset(
      {
        id: item.id,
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
            <Icons.Dump />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description className="font-medium">{t.subtitle}</Modal.Description>
          <div className="mt-8 w-full">
            <Modal.Description asChild>
              <Label htmlFor="name" className="font-medium">
                {t.text1}{' '}
                <span className="whitespace-pre-wrap break-words font-medium text-sm leading-5">
                  &apos;{removeWhitespaces(item.name)}&apos;
                </span>{' '}
                {t.text2}
              </Label>
            </Modal.Description>
            <Input.Field
              id="name"
              className="mt-4"
              placeholder={t.inputPlaceholder}
              onChange={(e) => setConfirmName(e.target.value)}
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
                colorScheme="red"
                disabled={
                  removeWhitespaces(confirmName) !== removeWhitespaces(item.name) || isPending
                }
                onClick={() => void removeAsset()}
              >
                {t.delete}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
