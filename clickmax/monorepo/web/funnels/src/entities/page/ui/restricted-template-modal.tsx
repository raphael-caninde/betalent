import { Modal } from '@clickmax/ui'
import NiceModal, { useModal } from '@ebay/nice-modal-react'
import { useTranslation } from 'react-i18next'
import type { Page } from '@/entities/page/model/page-contracts'
import { DeleteCircle } from '@/shared/ui/icons'

interface RestrictedTemplateModalProps {
  template: Page | undefined | null
  linkedOffer: string
  onSelectTemplate: (template: Page | null) => void
}

export const RestrictedTemplateModal = NiceModal.create(
  ({ template, linkedOffer, onSelectTemplate }: RestrictedTemplateModalProps) => {
    const { visible, remove, resolve } = useModal()

    const { t } = useTranslation()
    const translations = t('templateSelector', {
      returnObjects: true,
    })

    const templateColor = `linear-gradient(to bottom, #${template?.hex ? template.hex : 'eff1f7'}, rgba(0, 0, 0, 1))`

    function handleClose(shouldResolve?: boolean) {
      remove()
      onSelectTemplate(null)
      if (shouldResolve) resolve()
    }

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay onClick={() => handleClose()} />

          <Modal.Content
            className={
              'flex h-[50%] max-h-[442px] w-[60%] max-w-[972px] flex-col items-start gap-10 bg-white px-6 py-8 transition-all'
            }
          >
            <DeleteCircle
              onClick={() => handleClose()}
              className="absolute top-4 right-4 cursor-pointer stroke-black-base"
            />

            <div className="flex w-full items-center justify-between gap-10 px-6 py-8">
              <div
                className="relative flex min-h-[300px] min-w-[30%] max-w-[30%] items-center justify-center overflow-hidden rounded-2xl px-6 pt-6 pb-0"
                style={{
                  background: templateColor,
                }}
              >
                <img
                  src={template?.imageUrl ?? undefined}
                  alt={template?.name}
                  className="self-stretch rounded-t-2xl bg-no-repeat object-cover shadow-box-shadow"
                />
              </div>

              <div className="flex h-full min-w-[70%] max-w-[70%] flex-col items-start justify-start gap-8 py-4 pr-8">
                <div className="flex w-full flex-col items-start justify-between gap-8">
                  {template?.category === 'premium' && (
                    <div className="flex items-center justify-between gap-2 overflow-hidden rounded-md bg-[#EEE9FF] p-2">
                      <img
                        src={'/images/template/premium.png'}
                        alt={'Template Premium'}
                        width={15}
                        height={15}
                        className="object-cover"
                      />

                      <span className="cursor-default overflow-hidden text-clip text-right font-bold text-primary-800 text-sm uppercase leading-[140%] tracking-[0.28px]">
                        {translations.restrictedTemplateModal.premiumTemplate}
                      </span>
                    </div>
                  )}

                  {template?.category === 'special' && (
                    <div className="flex items-center justify-between gap-2 overflow-hidden rounded-md bg-[#A3FEFE] p-2">
                      <img
                        src={'/images/template/exclusive.png'}
                        alt={'Template Special'}
                        width={15}
                        height={15}
                        className="object-cover"
                      />

                      <span className="cursor-default overflow-hidden text-clip text-right font-bold text-[#011F1F] text-sm uppercase leading-[140%] tracking-[0.28px]">
                        {translations.restrictedTemplateModal.specialTemplate}
                      </span>
                    </div>
                  )}

                  <h1 className="-tracking-[0.48px] min-w-full max-w-full overflow-hidden truncate text-left font-semibold text-2xl text-gray-900 leading-[140%]">
                    {template?.name}
                  </h1>

                  <p className="break-words text-left font-medium text-base text-gray-800 leading-[140%]">
                    {template?.category === 'premium'
                      ? translations.restrictedTemplateModal.premiumTemplateDescription
                      : `${translations.restrictedTemplateModal.specialTemplateDescription} ${linkedOffer}`}
                  </p>
                </div>

                <div className="mt-auto flex w-full flex-col items-start justify-between gap-8">
                  <hr className="flex h-[1px] w-full bg-gray-200" />

                  <a
                    href={
                      template?.category === 'premium'
                        ? `${import.meta.env.VITE_USER_BASE_URL}/plans`
                        : 'https://bilhon.typeform.com/to/s7sj8Onf'
                    }
                    target="_blank"
                    rel="noreferrer noopener"
                    className="flex min-w-full items-center justify-center rounded-full bg-primary-800 px-6 py-4 font-semibold text-sm text-white leading-[120%]"
                  >
                    {template?.category === 'premium'
                      ? translations.restrictedTemplateModal.premiumTemplateButton
                      : translations.restrictedTemplateModal.specialTemplateButton}
                  </a>
                </div>
              </div>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
