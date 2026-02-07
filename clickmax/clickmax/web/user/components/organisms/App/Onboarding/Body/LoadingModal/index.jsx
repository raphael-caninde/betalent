'use client'

import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal } from '@clickmax/ui'
import Lottie from 'react-lottie'
import animationData from '../Card/animation/loading-funnel.json'
import { onboardingActions } from '@/store/ducks/onboarding'
import { Modals } from '@/constants'

export default function LoadingModal () {
  const t = useTranslations('Onboarding')

  const { modal } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const animationOptions = {
    loop: false,
    autoplay: true,
    animationData,
    rendererSettings: {
      preserveAspectRatio: 'xMidYMid slice'
    },
  }

  const animationEventListeners = [
    {
      eventName: 'complete',
      callback: () => {
        onboardingActions.resetAnimation()
        handleClose()
      },
    },
  ]

  return (
    <Modal.Root open={modal.id === Modals.ANIMATION_ONBOARDING} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='flex flex-col items-center justify-center text-center gap-4 p-8'>
          <div className='flex flex-col items-center justify-center ml-14'>
            <Lottie
              options={animationOptions}
              height={320}
              eventListeners={animationEventListeners}
            />
          </div>
          <p>{t('loadingAnimation')}</p>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
