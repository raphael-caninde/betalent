'use client'

import { useTranslations } from 'next-intl'
import { cn } from '@/utils/classnames'
import { manrope } from '@/styles/fonts'
import { useState, useEffect } from 'react'

import { PoliticalModals } from '@/components/organisms/Auth'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { TranslateButton } from '@/components/atoms'

export default function Footer ({ className }) {
  const t = useTranslations('Auth.Footer')
  const t2 = useTranslations('Components.Copyright')
  const year = new Date().getFullYear()

  const [modalOpened, setModalOpened] = useState(null)
  const termsOpen = modalOpened === 'terms'
  const privacyOpen = modalOpened === 'privacy'
  const supportOpen = modalOpened === 'support'

  const buttonStyles = 'text-xs font-regular text-text-lighter'

  const handleCloseModal = () => {
    setModalOpened(null)
    window.history.pushState({}, '', window.location.pathname) // Remove hash from URL
  }

  const handleOpenModal = (modal) => {
    setModalOpened(modal)
    window.history.pushState({}, '', `#${modal}`) // Add hash to URL
  }

  useEffect(() => {
    const hash = window.location.hash.substring(1) // Get hash without the '#'
    if (hash === 'terms' || hash === 'privacy' || hash === 'support') {
      setModalOpened(hash)
    }
  }, [])

  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3',
        manrope.className,
        className
      )}
    >
      <p className='text-xs font-regular text-gray-500'>
        Copyright © {year} - {t2('title')}
      </p>
      <div className='flex flex-row justify-center items-center gap-2'>
        <button
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA Suporte - Open modal support',
              event_category: 'auth',
            })
            handleOpenModal('support')
          }}
          className={buttonStyles}
        >
          {t('support')}
        </button>
        <div className='h-[14px] w-[2px] bg-details-outline text-gray-500' />

        <button
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA Termos de uso - Open modal terms',
              event_category: 'auth',
            })
            handleOpenModal('terms')
          }}
          className={buttonStyles}
        >
          {t('termsOfAgreement')}
        </button>
        <div className='h-[14px] w-[2px] bg-details-outline text-gray-500' />

        <button
          onClick={() => {
            triggerGTagEvent('click', {
              event_label: 'CTA Política de Privacidade - Open modal privacy',
              event_category: 'auth',
            })
            handleOpenModal('privacy')
          }}
          className={buttonStyles}
        >
          {t('privacyPolicy')}
        </button>
        <div className='h-[14px] w-[2px] bg-details-outline text-gray-500' />
        <button
          onClick={() => {
            const cookieYes = document.querySelector('.cky-btn-revisit')

            if (cookieYes) {
              cookieYes.click()
            }
          }}
          className={buttonStyles}
        >
          {t('cookiePolicy')}
        </button>
        <div className='h-[14px] w-[2px] bg-details-outline text-gray-500' />
        <TranslateButton />
      </div>
      <PoliticalModals.ModalTermsOfAgreement
        open={termsOpen}
        handleClose={handleCloseModal}
      />
      <PoliticalModals.ModalPrivacy
        open={privacyOpen}
        handleClose={handleCloseModal}
      />
      <PoliticalModals.ModalSupport
        open={supportOpen}
        handleClose={handleCloseModal}
      />
    </div>
  )
}
