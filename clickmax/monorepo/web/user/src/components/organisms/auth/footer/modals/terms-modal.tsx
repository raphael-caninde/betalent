import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import MarkdownConverter from '@/components/molecules/markdown-converter'
import MarkdownContent from '@/constants/markdown-content'
import { useSheet } from '@/hook/use-sheet'

export const TermsModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('TermsOfAgreement', { returnObjects: true })

  return (
    <Modal.Root open={visible}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="flex w-full max-w-[800px] flex-col items-start gap-6 p-6">
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description className="font-normal text-gray-500 text-sm md:text-base">
            {t.subtitle.replace('/date/', '28/06/2023')}
          </Modal.Description>
          <div
            id="terms-content"
            className="my-6 max-h-[340px] overflow-auto rounded-lg border border-white border-solid bg-[#fbfafc] p-4 shadow-base"
          >
            <MarkdownConverter>{MarkdownContent.TermsAgreementContent}</MarkdownConverter>
          </div>
          <hr className="h-[1px] w-full bg-[#B7C2D2]" />
          <div className="flex w-full justify-end">
            <Modal.Cancel>
              <Button onClick={close}>{t.close}</Button>
            </Modal.Cancel>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
