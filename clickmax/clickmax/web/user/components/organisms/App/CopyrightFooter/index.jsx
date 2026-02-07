'use client'

import { useTranslations } from 'next-intl'
import { cn } from '@/utils/classnames'
import { useState, useEffect } from 'react'
import { useRouter } from '@/hooks'
import { Icons, TranslateButton } from '@/components/atoms'
import { PoliticalModals } from '@/components/organisms/Auth'

export default function CopyrightFooter () {
  const t = useTranslations('Auth.Footer')
  const t2 = useTranslations('Components.Copyright')

  const year = new Date().getFullYear()

  const {
    isFunnelEditor,
    isPageEditor,
    isPagePreview,
    isImportFunnel,
    isImportWorkflow,
    isOffer,
    isWorkflowEditor,
    isWorkflowEditorImport,
    isRegisterAffiliate
  } = useRouter()

  const [modalOpened, setModalOpened] = useState(null)
  const termsOpen = modalOpened === 'terms'
  const privacyOpen = modalOpened === 'privacy'
  const supportOpen = modalOpened === 'support'

  const buttonStyles = 'text-xs font-regular text-details-outline py-3'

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

  if (isFunnelEditor || isPageEditor || isPagePreview || isImportFunnel || isImportWorkflow || isOffer || isWorkflowEditor || isWorkflowEditorImport || isRegisterAffiliate) {
    return <></>
  }

  return (
    <footer className='flex w-full fixed bottom-0 bg-[#F0F2F8] justify-center items-center z-[46]'>
      <div className={cn('pl-[173px] pr-[53px] min-w-[990px] max-w-[1450px] h-[44px] w-full items-center gap-3 flex justify-between bg-[#F0F2F8]')}>
        <div className='flex items-center gap-3'>
          <p className={buttonStyles}>Copyright © {year} - {t2('title')}</p>
          <div className='h-[14px] w-[2px] bg-details-outline text-details-outline' />
          <button onClick={() => handleOpenModal('support')} className={buttonStyles}>{t('support')}</button>
          <div className='h-[14px] w-[2px] bg-details-outline text-details-outline' />
          <button onClick={() => handleOpenModal('terms')} className={buttonStyles}>{t('termsOfAgreement')}</button>
          <div className='h-[14px] w-[2px] bg-details-outline text-details-outline' />
          <button onClick={() => handleOpenModal('privacy')} className={buttonStyles}>{t('privacyPolicy')}</button>
          <div className='h-[14px] w-[2px] bg-details-outline text-details-outline' />
          <button onClick={() => {
            const cookieYes = document.querySelector('.cky-btn-revisit')

            if (cookieYes) {
              cookieYes.click()
            }
          }} className={buttonStyles}>{t('cookiePolicy')}</button>
          <div className='h-[14px] w-[2px] bg-details-outline text-gray-500' />
          <TranslateButton />
          <div />
        </div>
        <div>
          <Icons.LogoGray className='max-w-[60px] max-h-[16px]' />
        </div>
      </div>
      <PoliticalModals.ModalTermsOfAgreement open={termsOpen} handleClose={handleCloseModal} />
      <PoliticalModals.ModalPrivacy open={privacyOpen} handleClose={handleCloseModal} />
      <PoliticalModals.ModalSupport open={supportOpen} handleClose={handleCloseModal} />
    </footer>
  )
}
