// TODO: mover logica do copy
import { Button, Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import { Device } from '@/shared/ui/icons'

export const ExceededModal = NiceModal.create(() => {
  const { visible, remove } = useModal()
  const { t } = useTranslation()

  const handleClick = () => {
    /*  window.open(`${import.meta.env.VITE_PLATFORM_BASE_URL}/plans`, '_blank') */
    window.open(
      'https://api.whatsapp.com/send/?phone=5531995418841&text&type=phone_number&app_absent=0',
      '_blank',
    )
  }

  return (
    <Modal.Root open={visible}>
      <Modal.Portal>
        <Modal.Overlay onClick={remove} className="z-[110]" />
        <Modal.Content className="z w-10/12 max-w-[400px]">
          <div className="flex w-full justify-center pb-8">
            <Device width={40} height={40} className="stroke-[#363940] transition-colors" />
          </div>
          <h2 className="m-auto max-w-[219px] pb-16 text-center font-semibold text-heading text-xl">
            {t('exceeded.pages')}
          </h2>
          <div className="flex w-full justify-between">
            <Button variant="outlined" className="w-full max-w-[160px]" onClick={remove}>
              {t('exceeded.close')}
            </Button>
            <Button onClick={handleClick} className="h-auto max-w-[160px]">
              {t('exceeded.more')}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
