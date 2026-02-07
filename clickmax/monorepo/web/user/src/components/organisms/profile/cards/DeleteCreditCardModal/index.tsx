import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'
import { useDeleteCreditCard } from '@/services/payments/use-payment-mutation'
import { appToast } from '@/shared/ui/toast'

interface DeleteCreditCardModalProps {
  cardId: string
}

export const DeleteCreditCardModal = NiceModal.create(({ cardId }: DeleteCreditCardModalProps) => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Profile.Payments.Delete', {
    returnObjects: true,
  })

  const { mutateAsync: deleteCreditCard, isPending: isPendingDeleteCreditCard } =
    useDeleteCreditCard()

  const submit = async () => {
    await deleteCreditCard(cardId, {
      onSuccess: () => {
        close()
        appToast.success({
          title: t.Toast.title,
          description: t.Toast.description,
        })
        return
      },
    })
    close()
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>{t.subtitle}</Modal.Description>

          <Button
            colorScheme="red"
            className="min-w-[100px]"
            isLoading={isPendingDeleteCreditCard}
            disabled={isPendingDeleteCreditCard}
            onClick={submit}
          >
            {t.delete}
          </Button>
          <Button variant="outlined" className="min-w-[100px]" onClick={close}>
            {t.cancel}
          </Button>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
