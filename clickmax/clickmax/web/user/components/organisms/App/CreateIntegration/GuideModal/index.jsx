'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { globalStore } from '@/store'
import { modalActions } from '@/store/ducks/modal'
import { Button, Modal } from '@clickmax/ui'
import { Icons } from '@/components/atoms'
import Image from 'next/image'

export default function GuideModal ({ selectedPlatform }) {
  const [currentStep, setCurrentStep] = useState(0)

  const { modal: { id } } = useSnapshot(globalStore)

  const t = useTranslations('CreateIntegration.CircleGuideModal')

  const zapierGuide = [
    { image: '/images/guide-modal/zapier/step-1.png', description: t('Zapier.step1') },
    { image: '/images/guide-modal/zapier/step-2.png', description: t('Zapier.step2') },
    { image: '/images/guide-modal/zapier/step-3.gif', description: t('Zapier.step3') },
    { image: '/images/guide-modal/zapier/step-4.png', description: t('Zapier.step4') },
    { image: '/images/guide-modal/zapier/step-5.png', description: t('Zapier.step5') },
    { image: '/images/guide-modal/zapier/step-6.png', description: t('Zapier.step6') },
    { image: '/images/guide-modal/zapier/step-7.gif', description: t('Zapier.step7') },
  ]

  const makeGuide = [
    { image: '/images/guide-modal/make/step-1.png', description: t('Make.step1') },
    { image: '/images/guide-modal/make/step-2.png', description: t('Make.step2') },
    { image: '/images/guide-modal/make/step-3.png', description: t('Make.step3') },
    { image: '/images/guide-modal/make/step-4.png', description: t('Make.step4') },
    { image: '/images/guide-modal/make/step-5.gif', description: t('Make.step5') },
    { image: '/images/guide-modal/make/step-6.gif', description: t('Make.step6') },
    { image: '/images/guide-modal/make/step-7.png', description: t('Make.step7') },
  ]

  const guide = selectedPlatform === 'zapier' ? zapierGuide : makeGuide

  const handleClose = () => {
    setCurrentStep(0)
    modalActions.close()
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

  const highlightSelectedPlatformText = (text) => {
    const regex = new RegExp(`(${selectedPlatform})`, 'i')

    return text.split(regex).map((part, index) =>
      part.toLocaleLowerCase() === selectedPlatform.toLocaleLowerCase()
        ? (
        <span key={index} className="text-[#00F]">
          {part}
        </span>
          )
        : (
        <span key={index}>
          {part}
        </span>
          )
    )
  }

  return (
    <Modal.Root open={id === Modals.INTEGRATION_CREATION_GUIDE_MODAL} onClose={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />

        <Modal.Content className="flex flex-col items-center justify-center min-w-[845px] max-w-[845px] h-auto gap-4 rounded-2xl bg-[#F8F9FA] p-0 shadow-box-shadow">
          <div
            onClick={handleClose}
            className='absolute right-0 -top-10 cursor-pointer'
          >
            <Icons.Close
              className="rounded-full bg-[#F9FAFB] w-[25px] h-[25px] p-1 stroke-black-base"
            />
          </div>

          <div className='flex flex-col w-full rounded-2xl'>
            <div className='flex flex-col w-full py-8 items-center justify-center self-stretch gap-8'>
              <div className='flex flex-col w-full gap-4 items-center self-stretch'>
                <Modal.Title className="text-black-base text-center text-[22px] font-semibold leading-[120%] -tracking-[0.44px]">
                  {t('title')}
                </Modal.Title>

                <Modal.Description className="text-gray-700 text-sm font-medium leading-[150%]">
                  {highlightSelectedPlatformText(guide[currentStep].description)}
                </Modal.Description>
              </div>

              <Image
                src={guide[currentStep].image}
                width={543}
                height={286}
                priority
                quality={100}
                className='rounded-lg shadow-box-shadow max-w-[543px] min-w-[543px] max-h-[286px] min-h-[286px] object-cover'
              />
            </div>

            <div className="flex w-full items-end justify-between bg-white py-8 px-6 rounded-b-2xl">
              <span className='font-semibold text-sm leading-[19px] text-gray-500'>
                {currentStep + 1}/{guide.length}
              </span>

              <div className='flex gap-6 items-center'>
                {currentStep < selectedPlatform.length - 1 && (
                  <span
                    onClick={skipAllSteps}
                    className="font-semibold text-sm leading-[19px] text-gray-400 cursor-pointer"
                  >
                    {t('skipAllStepsButton')}
                  </span>
                )}

                <Button onClick={nextStep} className="max-w-[165px] min-w-[165px]">
                  {currentStep < selectedPlatform.length - 1 ? t('nextStepButton') : t('finishButton')}
                </Button>
              </div>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
