import { useState } from 'react'
import { ModalPrivacy } from './modal-privacy'
import { ModalTermsOfAgreement } from './modal-terms-of-agreement'

export const Footer = () => {
  const [modalOpened, setModalOpened] = useState<'terms' | 'policy' | null>(null)

  const handleCloseModal = () => setModalOpened(null)

  return (
    <footer className="mb-10 flex flex-col items-center gap-[26px] pt-8">
      <div className="flex flex-col gap-4">
        <h6 className="text-center font-manrope font-medium text-gray-500 text-xs leading-[150%]">
          Copyright © 2023 Clickmax. Todos os direitos reservados.
        </h6>
        <div className="flex justify-center gap-3">
          <button
            type="button"
            onClick={() => setModalOpened('terms')}
            className="font-manrope font-medium text-gray-500 text-xs leading-[150%]"
          >
            Termos de uso
          </button>
          <div className="h-full w-[1px] bg-gray-500" />
          <button
            type="button"
            onClick={() => setModalOpened('policy')}
            className="font-manrope font-medium text-gray-500 text-xs leading-[150%]"
          >
            Política de privacidade
          </button>
        </div>
      </div>
      <ModalTermsOfAgreement open={modalOpened === 'terms'} handleClose={handleCloseModal} />
      <ModalPrivacy open={modalOpened === 'policy'} handleClose={handleCloseModal} />
    </footer>
  )
}
