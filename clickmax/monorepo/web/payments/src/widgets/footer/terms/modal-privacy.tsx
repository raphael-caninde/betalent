'use client'

import { Button } from '@clickmax/ui'
import { useEffect } from 'react'
import MarkdownContent from '@/shared/lib/constants/markdown-content'
import useResetScroll from '@/shared/lib/use-reset-scroll'
import MarkdownConverter from '@/shared/ui/markdown-converter'
import Modal from '@/shared/ui/modal'

export default function ModalPrivacy({
  open,
  handleClose,
}: {
  open: boolean
  handleClose: () => void
}) {
  const resetScroll = useResetScroll('policy-content')

  useEffect(() => {
    if (!open) {
      return
    }

    resetScroll()
  }, [open, resetScroll])

  return (
    <Modal open={open} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[800px]">
        <Modal.Title>Política de privacidade</Modal.Title>
        <Modal.Subtitle>Última atualização em 28/06/2023</Modal.Subtitle>
        <Modal.Content>
          <div
            id="policy-content"
            className="my-6 max-h-[340px] overflow-auto rounded-md p-4 ring-1 ring-details-outline"
          >
            <MarkdownConverter>{MarkdownContent.PrivacyPolicyContent}</MarkdownConverter>
          </div>
        </Modal.Content>
        <Modal.Footer>
          <Button
            className="h-[40px] rounded-[32px] bg-primary-700 px-4 py-2 font-manrope font-semibold text-[13px] text-white leading-[120%] hover:bg-primary-800"
            onClick={handleClose}
          >
            Fechar
          </Button>
        </Modal.Footer>
      </Modal.Body>
    </Modal>
  )
}
