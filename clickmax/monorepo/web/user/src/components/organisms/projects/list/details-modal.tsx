import { Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useSheet } from '@/hook/use-sheet'

export const DetailsModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  return (
    <Modal.Root open={visible}>
      <Modal.Portal>
        <Modal.Overlay onClick={close} />
        <Modal.Content className="gap-8">Modal teste</Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
