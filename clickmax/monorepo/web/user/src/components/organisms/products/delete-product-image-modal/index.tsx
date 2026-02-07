import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useDeleteImageMutation } from '@/services/products/use-products-mutation'
import { appToast } from '@/shared/ui/toast'

export const DeleteProductImageModal = NiceModal.create(
  ({ id, type }: { id: string; type: string }) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('EditProduct.DeleteFileModal', {
      returnObjects: true,
    })

    const { mutateAsync: deleteImage, isPending } = useDeleteImageMutation()

    const deleteProduct = async () => {
      await deleteImage(
        {
          id,
          type,
        },
        {
          onSuccess: () => {
            appToast.success({
              title: t.Toast.title,
              description: t.Toast.description,
            })
            close()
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
            <Modal.Description>{t.subtitle}</Modal.Description>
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
                  disabled={isPending}
                  isLoading={isPending}
                  onClick={() => void deleteProduct()}
                >
                  {t.delete}
                </Button>
              </Modal.Action>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
