import { Button, Icons, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useDeleteListMutation } from '@/services/crm/use-crm-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/format-remove-whites-spaces'

export const DeleteListModal = NiceModal.create(({ id, name }: { id: string; name: string }) => {
  const { visible, close } = useSheet()
  const handleClose = () => close()

  const { t: translations } = useTranslation()
  const t = translations('Lists.Delete', { returnObjects: true })

  const { mutateAsync: deleteList, isPending } = useDeleteListMutation()

  const [confirmName, setName] = useState('')

  async function handleDeleteList() {
    try {
      await deleteList(id)
      appToast.success({
        title: t.Toast.title,
        description: t.Toast.description,
      })
      close()
    } catch (_error) {
      appToast.error({
        title: t.Toast.title,
        description: t.Toast.description,
      })
    }
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <Icons.Dump />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>{t.subtitle}</Modal.Description>
          <div className="mt-8 w-full">
            <Modal.Description asChild>
              <Label htmlFor="name">
                {t.text1}{' '}
                <span className="whitespace-pre-wrap break-words font-bold text-sm leading-5">
                  '{removeWhitespaces(name)}'
                </span>{' '}
                {t.text2}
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
                onClick={handleClose}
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
                className={cn('w-full min-w-[160px] max-w-[160px]', {
                  'hover:bg-gray-100':
                    removeWhitespaces(confirmName) !== removeWhitespaces(name) || isPending,
                })}
                colorScheme="red"
                disabled={removeWhitespaces(confirmName) !== removeWhitespaces(name) || isPending}
                isLoading={isPending}
                onClick={() => handleDeleteList()}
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
