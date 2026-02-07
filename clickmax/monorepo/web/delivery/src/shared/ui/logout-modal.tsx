import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import type { NavigateFn } from '@tanstack/react-router'
import { useSheet } from '@/hook/use-sheet'

interface LogoutModalProps {
  navigate: NavigateFn
}

export const LogoutModal = NiceModal.create(({ navigate }: LogoutModalProps) => {
  const { visible, close } = useSheet()

  const handleClose = () => {
    close()
  }

  return (
    <Modal.Root open={visible} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className="gap-1">
          <Modal.Title>Deseja realmente sair?</Modal.Title>

          <div className="mt-8 flex justify-between gap-4">
            <Modal.Cancel>
              <Button
                onClick={close}
                className="w-full min-w-[160px] max-w-[160px]"
                size="small"
                variant="outlined"
              >
                Cancelar
              </Button>
            </Modal.Cancel>

            <Modal.Action>
              <Button
                size="small"
                className="w-full min-w-[160px] max-w-[160px]"
                colorScheme="black"
                onClick={() => void navigate({ to: '/' })}
              >
                Sair
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
