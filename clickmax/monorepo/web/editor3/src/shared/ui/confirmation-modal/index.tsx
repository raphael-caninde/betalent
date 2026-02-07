import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { Button } from '@/shared/ui/button'
import { ModalBase, ModalClose, ModalContainer } from '@/shared/ui/modal'

export interface ConfirmationModalProps {
  title: React.ReactNode
  confirmText: string
  cancelText: string
}

export interface ClosePayload {
  confirm: boolean
  remove: () => void
}

export const ConfirmationModal = NiceModal.create(
  ({ title, confirmText, cancelText }: ConfirmationModalProps) => {
    const { visible, remove, resolve } = useModal()

    function handleClose(confirm: boolean) {
      resolve({ confirm, remove })
    }

    return (
      <ModalBase open={visible} onClose={() => handleClose(false)} contentClassName="max-w-[400px]">
        <ModalContainer>
          <div className="p-8">
            <ModalClose className="absolute top-4 right-4" />

            <p className="mt-4 text-center font-semibold text-black-base text-xl">{title}</p>

            <div className="mt-10 flex gap-4">
              <Button
                variant="outline"
                color="black"
                onClick={() => handleClose(false)}
                className="rounded-[32px]"
              >
                {cancelText}
              </Button>
              <Button onClick={() => handleClose(true)}>{confirmText}</Button>
            </div>
          </div>
        </ModalContainer>
      </ModalBase>
    )
  },
)
