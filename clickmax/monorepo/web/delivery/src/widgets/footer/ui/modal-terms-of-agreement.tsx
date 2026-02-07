import { Button, Modal } from '@clickmax/ui'
import { useEffect } from 'react'
import MarkdownContent from '@/shared/lib/constants/markdown-content'
import useResetScroll from '@/shared/lib/use-reset-scroll'
import { MarkdownConverter } from '@/shared/ui/markdown-converter'

export function ModalTermsOfAgreement({
  open,
  handleClose,
}: {
  open: boolean
  handleClose: () => void
}) {
  const resetScroll = useResetScroll('terms-content')

  useEffect(() => {
    if (!open) {
      return
    }

    resetScroll()
  }, [open, resetScroll])

  return (
    <Modal.Root open={open} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="min-w-[800px]">
          <Modal.Title>Termos de uso</Modal.Title>
          <Modal.Description>Última atualização em 28/06/2023</Modal.Description>
          <div
            id="terms-content"
            className="my-6 max-h-[340px] overflow-auto rounded-md p-4 ring-1 ring-details-outline"
          >
            <MarkdownConverter>{MarkdownContent.TermsAgreementContent}</MarkdownConverter>
          </div>
          <Modal.Action>
            <Button
              className="h-[40px] min-w-[200px] rounded-[32px] px-4 py-2 font-manrope font-semibold text-[13px] leading-[120%]"
              onClick={handleClose}
            >
              Fechar
            </Button>
          </Modal.Action>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
