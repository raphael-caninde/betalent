import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'

export const BankDetailsModal = NiceModal.create(() => {
  const { t: translations } = useTranslation()
  const t = translations('WelcomePartner.ModalBankDetails', {
    returnObjects: true,
  })

  const { visible, close } = useSheet()

  return (
    <Modal.Root open={visible}>
      <Modal.Portal>
        <Modal.Overlay onClick={close} />
        <Modal.Content className="w-[90vw] max-w-[450px] rounded-lg border border-[#b3ff53] bg-white px-12 py-[34px] shadow data-[state=open]:animate-content-show">
          <div className="flex flex-col items-center">
            <img
              className="h-auto w-full max-w-64"
              src="/images/welcome-partner/illustration-card.webp"
              alt="Ilustração de cartão"
              width={200}
              height={100}
            />
            <span className="mt-6 mb-2 text-center font-medium text-2xl text-[#020005] leading-snug">
              {t.title}
            </span>

            <a className="mt-6 mb-3 w-full" href="/seller" target="_blank" rel="noreferrer">
              <Button className="w-full max-w-full bg-[#b3ff53] text-[#350fc9]" size="large">
                {t.action}
              </Button>
            </a>

            <div className="flex flex-col items-center gap-3 rounded-md bg-yellow-200/60 px-3 py-6">
              <span className="text-center font-bold text-[#666c73] text-sm leading-tight">
                {t.text1}
              </span>
              <span className="text-center font-normal text-[#666c73] text-sm leading-tight">
                {t.text2}
              </span>
              <span className="text-center font-normal text-[#666c73] text-sm leading-tight">
                {t.text3}
                <button
                  type="button"
                  className="cursor-pointer font-normal text-[#020005] text-sm leading-tight underline"
                  onClick={() => window.location.reload()}
                >
                  {t.link}
                </button>
              </span>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
