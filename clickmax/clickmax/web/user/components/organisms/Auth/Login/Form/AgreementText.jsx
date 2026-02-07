'use client'

import { useState } from 'react'
import { PoliticalModals } from '@/components/organisms/Auth'
import { useTranslations } from 'next-intl'

export default function AgreementText () {
  const t = useTranslations('Login')

  const [modalOpened, setModalOpened] = useState(null)
  const termsOpen = modalOpened === 'terms'
  const privacyOpen = modalOpened === 'privacy'

  const handleCloseModal = () => setModalOpened(null)

  return (
    <>
      <p className='text-xs text-gray-500'>
        {t('text')}{' '}
        <span onClick={() => setModalOpened('terms')} className='cursor-pointer text-main-500 underline'>{t('terms')}</span> {t('and')}{' '}
        <span onClick={() => setModalOpened('privacy')} className='cursor-pointer text-main-500 underline'>{t('privacy')}</span>.
      </p>
      <PoliticalModals.ModalTermsOfAgreement open={termsOpen} handleClose={handleCloseModal} />
      <PoliticalModals.ModalPrivacy open={privacyOpen} handleClose={handleCloseModal} />
    </>
  )
}
