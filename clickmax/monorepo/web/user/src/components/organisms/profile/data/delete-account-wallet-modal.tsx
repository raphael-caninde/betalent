import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'

export const DeleteAccountWalletModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Profile.DeleteAccount.ModalWaller', {
    returnObjects: true,
  })

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="gap-8">
          <Icons.Leads width={42} height={42} />
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>{t.description}</Modal.Description>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button onClick={close} className="min-w-[160px]" variant="outlined">
                {t.cancel}
              </Button>
            </Modal.Cancel>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
