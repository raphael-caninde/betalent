import { Button, Icons as IconsUi, Input, Label, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import Icons from '@/components/atoms/icons'
import { useSheet } from '@/hook/use-sheet'
import { useDeleteMessageMutation } from '@/services/hermes/use-hermes-mutation'
import { cn } from '@/shared/lib/classnames'
import { appToast } from '@/shared/ui/toast'
import { removeWhitespaces } from '@/utils/format-remove-whites-spaces'

export const DeleteMessageModal = NiceModal.create(({ id, name }: { id: string; name: string }) => {
  const { visible, close } = useSheet()
  const handleClose = () => close()

  const { t: translations } = useTranslation()
  const t = translations('Messages.Delete', { returnObjects: true })

  const { mutateAsync, isPending } = useDeleteMessageMutation()
  const [confirmName, setName] = useState('')

  const handleDeleteList = async () => {
    await mutateAsync(id, {
      onSuccess: () => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        close()
      },
    })
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <div>
            <IconsUi.Dump />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>
            {t.subtitle}
            <div
              className={cn(
                'mt-5 flex w-full max-w-[1020px] flex-row items-center gap-2 rounded-lg border border-amber-300 p-3',
              )}
            >
              <Icons.Warning width={32} height={32} stroke="#fcd34d" />
              <h4 className="font-manrope font-medium text-amber-300 text-xs leading-[18px]">
                {t.warning}
              </h4>
            </div>
          </Modal.Description>
          <div className="mt-8 w-full">
            <Modal.Description asChild>
              <Label htmlFor="name">
                {t.title1} <span className="font-bold text-sm leading-5">'{name}'</span> {t.title2}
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
                onClick={handleDeleteList}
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
