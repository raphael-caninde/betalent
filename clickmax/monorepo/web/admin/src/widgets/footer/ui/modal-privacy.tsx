import { Button, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import MarkdownContent from '@/shared/lib/constants/markdown-content'
import { MarkdownConverter } from '@/shared/ui/markdown-converter'

export const ModalPrivacy = NiceModal.create(() => {
  const modal = useModal()

  return (
    <Modal.Root open>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="min-w-[800px]">
          <Modal.Title>Política de privacidade</Modal.Title>
          <Modal.Description>Última atualização em 28/06/2023</Modal.Description>
          <div
            id="policy-content"
            className="my-6 max-h-[340px] overflow-auto rounded-md p-4 ring-1 ring-details-outline"
          >
            <MarkdownConverter>{MarkdownContent.PrivacyPolicyContent}</MarkdownConverter>
          </div>
          <Modal.Action>
            <Button
              className="h-[40px] min-w-[200px] rounded-[32px] bg-primary-700 px-4 py-2 font-manrope font-semibold text-[13px] text-white leading-[120%] hover:bg-primary-800"
              onClick={() => modal.remove()}
            >
              Fechar
            </Button>
          </Modal.Action>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
