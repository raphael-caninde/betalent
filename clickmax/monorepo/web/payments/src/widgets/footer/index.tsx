'use client'

import { useState } from 'react'
import * as Icon from '@/shared/ui/icons'
import ModalPrivacy from '@/widgets/footer/terms/modal-privacy'
import ModalTermsOfAgreement from '@/widgets/footer/terms/modal-terms-of-agreement'

export const Footer = () => {
  const [modalOpened, setModalOpened] = useState<'terms' | 'policy' | null>(null)

  const handleCloseModal = () => setModalOpened(null)

  return (
    <footer className="mb-10 flex flex-col items-center gap-8 pt-8 md:flex-row">
      <div className="flex items-center gap-4">
        <Icon.ClickMaxV2Sm />

        <span className="text-center font-medium text-[#697077] text-sm leading-tight">
          Copyright © 2025 - All rights reserved
        </span>
      </div>

      <div className="hidden h-3 w-px bg-[#DEE0E2] md:block" />

      <div className="flex items-center gap-8">
        <button
          type="button"
          className="text-center font-normal text-[#697077] text-sm leading-tight"
          onClick={() => setModalOpened('terms')}
        >
          Termos de uso
        </button>

        <button
          type="button"
          className="text-center font-normal text-[#697077] text-sm leading-tight"
          onClick={() => setModalOpened('policy')}
        >
          Política de privacidade
        </button>
      </div>

      <ModalTermsOfAgreement open={modalOpened === 'terms'} handleClose={handleCloseModal} />
      <ModalPrivacy open={modalOpened === 'policy'} handleClose={handleCloseModal} />
    </footer>
  )
}
