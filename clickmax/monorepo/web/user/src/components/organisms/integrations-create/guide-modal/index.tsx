import { Button, Icons, Modal } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useSheet } from '@/hook/use-sheet'

export type IntegrationsGuideModalProps = {
  selectedPlatform: string
}

export const IntegrationsGuideModal = NiceModal.create(
  ({ selectedPlatform }: IntegrationsGuideModalProps) => {
    const { t: translations } = useTranslation()
    const t = translations('CreateIntegration.CircleGuideModal', {
      returnObjects: true,
    })

    const [currentStep, setCurrentStep] = useState(0)

    const { close, visible } = useSheet()

    const zapierGuide = [
      {
        image: '/images/guide-modal/zapier/step-1.png',
        description: t.Zapier.step1,
      },
      {
        image: '/images/guide-modal/zapier/step-2.png',
        description: t.Zapier.step2,
      },
      {
        image: '/images/guide-modal/zapier/step-3.gif',
        description: t.Zapier.step3,
      },
      {
        image: '/images/guide-modal/zapier/step-4.png',
        description: t.Zapier.step4,
      },
      {
        image: '/images/guide-modal/zapier/step-5.png',
        description: t.Zapier.step5,
      },
      {
        image: '/images/guide-modal/zapier/step-6.png',
        description: t.Zapier.step6,
      },
      {
        image: '/images/guide-modal/zapier/step-7.gif',
        description: t.Zapier.step7,
      },
    ]

    const makeGuide = [
      {
        image: '/images/guide-modal/make/step-1.png',
        description: t.Make.step1,
      },
      {
        image: '/images/guide-modal/make/step-2.png',
        description: t.Make.step2,
      },
      {
        image: '/images/guide-modal/make/step-3.png',
        description: t.Make.step3,
      },
      {
        image: '/images/guide-modal/make/step-4.png',
        description: t.Make.step4,
      },
      {
        image: '/images/guide-modal/make/step-5.gif',
        description: t.Make.step5,
      },
      {
        image: '/images/guide-modal/make/step-6.gif',
        description: t.Make.step6,
      },
      {
        image: '/images/guide-modal/make/step-7.png',
        description: t.Make.step7,
      },
    ]

    const guide = selectedPlatform === 'zapier' ? zapierGuide : makeGuide

    const handleClose = () => {
      setCurrentStep(0)
      close()
    }

    const nextStep = () => {
      if (currentStep < guide.length - 1) {
        setCurrentStep(currentStep + 1)
      } else {
        handleClose()
      }
    }

    const skipAllSteps = () => {
      setCurrentStep(guide.length - 1)
    }

    const highlightSelectedPlatformText = (text: string) => {
      const regex = new RegExp(`(${selectedPlatform})`, 'i')

      return text.split(regex).map((part) =>
        part.toLocaleLowerCase() === selectedPlatform.toLocaleLowerCase() ? (
          <span key={part} className="text-[#00F]">
            {part}
          </span>
        ) : (
          <span key={part}>{part}</span>
        ),
      )
    }

    return (
      <Modal.Root open={visible} onOpenChange={handleClose}>
        <Modal.Portal>
          <Modal.Overlay />

          <Modal.Content className="flex h-auto min-w-[845px] max-w-[845px] flex-col items-center justify-center gap-4 rounded-2xl bg-[#F8F9FA] p-0 shadow-box-shadow">
            <button
              type="button"
              onClick={handleClose}
              className="-top-10 absolute right-0 cursor-pointer"
            >
              <Icons.Close className="h-[25px] w-[25px] rounded-full bg-[#F9FAFB] stroke-black-base p-1" />
            </button>

            <div className="flex w-full flex-col rounded-2xl">
              <div className="flex w-full flex-col items-center justify-center gap-8 self-stretch py-8">
                <div className="flex w-full flex-col items-center gap-4 self-stretch">
                  <Modal.Title className="-tracking-[0.44px] text-center font-semibold text-[22px] text-black-base leading-[120%]">
                    {t.title}
                  </Modal.Title>

                  <Modal.Description className="font-medium text-gray-700 text-sm leading-[150%]">
                    {highlightSelectedPlatformText(guide[currentStep]?.description || '')}
                  </Modal.Description>
                </div>

                <img
                  src={guide[currentStep]?.image}
                  width={543}
                  height={286}
                  alt={guide[currentStep]?.description}
                  className="max-h-[286px] min-h-[286px] min-w-[543px] max-w-[543px] rounded-lg object-cover shadow-box-shadow"
                />
              </div>

              <div className="flex w-full items-end justify-between rounded-b-2xl bg-white px-6 py-8">
                <span className="font-semibold text-gray-500 text-sm leading-[19px]">
                  {currentStep + 1}/{guide.length}
                </span>

                <div className="flex items-center gap-6">
                  {currentStep < selectedPlatform.length - 1 && (
                    <button
                      type="button"
                      onClick={skipAllSteps}
                      className="cursor-pointer font-semibold text-gray-400 text-sm leading-[19px]"
                    >
                      {t.skipAllStepsButton}
                    </button>
                  )}

                  <Button onClick={nextStep} className="min-w-[165px] max-w-[165px]">
                    {currentStep < selectedPlatform.length - 1 ? t.nextStepButton : t.finishButton}
                  </Button>
                </div>
              </div>
            </div>
          </Modal.Content>
        </Modal.Portal>
      </Modal.Root>
    )
  },
)
