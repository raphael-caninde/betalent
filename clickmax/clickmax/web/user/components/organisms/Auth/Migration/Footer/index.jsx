'use client'

import { Icons, Typography } from '@/components/atoms'
import { PoliticalModals } from '@/components/organisms/Auth'
import { Sizes } from '@/constants'
import { useTranslations } from 'next-intl'
import { useState, useEffect } from 'react'

export default function Footer () {
  const t = useTranslations('Migration.Footer')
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
    <div className="footer flex flex-col gap-2">
      <Icons.LogoGray className="mx-auto" />
      <Typography.Body size={Sizes.XS} className="w-full text-center">
        Copryright © {year} - {t2('title')}
      </Typography.Body>
      <div className="flex flex-row justify-center items-center gap-2">
        <button
          onClick={() => handleOpenModal('support')}
          className={buttonStyles}
        >
          {t('support')}
        </button>
        <div className="h-[2px] w-[2px] bg-text-lighter text-text-lighter rounded-full" />
        <button
          onClick={() => handleOpenModal('terms')}
          className={buttonStyles}
        >
          {t('termsOfAgreement')}
        </button>
        <div className="h-[2px] w-[2px] bg-text-lighter rounded-full" />
        <button
          onClick={() => handleOpenModal('privacy')}
          className={buttonStyles}
        >
          {t('privacyPolicy')}
        </button>
        <div />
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
