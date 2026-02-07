import { Button, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { contactInfos } from '@/constants/contact-infos'
import { useSheet } from '@/hook/use-sheet'
import { ArrowRedirect } from '@/shared/ui/icons'
import { triggerGTagEvent } from '@/utils/trigger-gta-event'

export const SupportModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const { t: translations } = useTranslation()
  const t = translations('Support', { returnObjects: true })

  return (
    <Modal.Root open={visible}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="flex w-full max-w-[440px] flex-col items-start gap-6 p-6">
          <Modal.Title>{t.title}</Modal.Title>
          <Modal.Description className="font-normal text-gray-500 text-sm md:text-base">
            {t.subtitle}
          </Modal.Description>
          <a
            target="_blank"
            className="flex w-full gap-4 rounded-lg px-4 py-6 font-bold shadow-custom-shadow"
            href={contactInfos.wppLink}
            rel="noreferrer"
            onClick={() =>
              triggerGTagEvent('click', {
                event_label: 'CTA Abrir Whatsapp',
                event_category: 'auth',
              })
            }
          >
            <ArrowRedirect width={24} height={24} className="cursor-pointer stroke-[#03A0F0]" />
            {t.wpp}
          </a>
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
