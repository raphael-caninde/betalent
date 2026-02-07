import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useDeleteFaviconMutation } from '@/services/pages/use-pages-mutation'
import { appToast } from '@/shared/ui/toast'

export type DeleteFaviconModalProps = {
  projectSlug: string
  pageSlug: string
}

export const DeleteFaviconModal = NiceModal.create(
  ({ pageSlug, projectSlug }: DeleteFaviconModalProps) => {
    const { visible, close } = useSheet()

    const { t: translations } = useTranslation()
    const t = translations('PagesProperties.Data.Favicon', {
      returnObjects: true,
    })

    const handleClose = () => {
      close()
    }

    const { mutateAsync: deleteFavicon, isPending } = useDeleteFaviconMutation()

    const removeImage = async () => {
      await deleteFavicon(
        { projectSlug, pageSlug },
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
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay onClick={handleClose} />
          <Modal.Content className="gap-8">
            <Modal.Title>{t.title}</Modal.Title>
            <Modal.Description>{t.subtitle}</Modal.Description>
            <div className="mt-8 flex w-full gap-2">
              <Button
                className="w-full min-w-[160px] max-w-[160px]"
                variant="outlined"
                size="large"
                onClick={close}
              >
                {t.cancel}
              </Button>
              <Button
                size="large"
                className="w-full min-w-[160px] max-w-[160px]"
                colorScheme="red"
                onClick={() => void removeImage()}
                isLoading={isPending}
              >
                {t.delete}
              </Button>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
