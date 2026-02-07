import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'

export const ApprovalAffiliationModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('RegisterAffiliate.ApprovalModal', {
    returnObjects: true,
  })

  const navigation = useNavigate()

  const goBack = () => {
    close()

    void navigation({ to: '/marketplace' })
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="w-full max-w-[512px] gap-6">
          <img alt="gift" src="/images/marketplace/gift.png" className="min-w-[200px]" />
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description>{t.description}</Modal.Description>
          <div className="mt-8 flex justify-between gap-4">
            <Modal.Action>
              <Button size="large" className={'min-w-[197px]'} onClick={goBack}>
                {t.back}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
