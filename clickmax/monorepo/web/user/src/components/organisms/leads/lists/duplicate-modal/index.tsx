import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useDuplicateListMutation } from '@/services/crm/use-crm-mutation'
import { appToast } from '@/shared/ui/toast'

export const DuplicateListModal = NiceModal.create(({ id }: { id: string }) => {
  const { visible, close } = useSheet()
  const { t: translations } = useTranslation()
  const t = translations('Lists.Duplicate', {
    returnObjects: true,
  })

  const handleClose = () => close()
  const { mutateAsync: duplicateList, isPending } = useDuplicateListMutation()

  const handleDuplicate = async () => {
    await duplicateList(id, {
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
            <Icons.CheckCircleOutline />
          </div>
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>{t.subtitle1}</Modal.Description>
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
                className="w-full min-w-[160px] max-w-[160px]"
                disabled={isPending}
                isLoading={isPending}
                onClick={handleDuplicate}
              >
                {' '}
                {t.duplicate}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
