import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useArchiveOfferMutation } from '@/services/products/use-products-mutation'
import { appToast } from '@/shared/ui/toast'

export interface ArchiveOfferModalProps {
  offerId: string
}

export const ArchiveOfferModal = NiceModal.create(({ offerId }: ArchiveOfferModalProps) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Product.List.ArchiveOfferModal', {
    returnObjects: true,
  })

  const { mutateAsync: archiveOffer, isPending: isPendingArchiveOffer } = useArchiveOfferMutation()

  const handleArchiveOffer = async () => {
    await archiveOffer(offerId, {
      onSuccess: () => {
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        close()
      },
    })
  }

  const handleClose = () => {
    close()
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />

        <Modal.Content className="gap-1">
          <Modal.Title>{t.title}</Modal.Title>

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
                disabled={isPendingArchiveOffer}
                isLoading={isPendingArchiveOffer}
                onClick={() => void handleArchiveOffer()}
              >
                {t.archive}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
