'use client'

import { MarkdownContent, Modals } from '@/constants'
import { modalStore } from '@/store/ducks/modal'
import { useState } from 'react'
import { useSnapshot } from 'valtio'
import { Accordion, Modal as ModalComponent } from '@/components/molecules'
import { Button } from '@/components/atoms'
import { globalActions } from '@/store'
import { PoliticalModals } from '../../Auth'

const AccordionContent = ({ toggleSecondaryModal, description }) => {
  return (
    <>
      <span className='text-sm text-subtitle'>
        {description}
      </span>
      <div className='my-6'>
        <button type='button' className='text-primary-max underline' onClick={toggleSecondaryModal}>Ler na integra</button>
      </div>
    </>
  )
}

export function Modal ({ className, ...props }) {
  const [secondaryModal, setSecondaryModal] = useState(false)
  const { id } = useSnapshot(modalStore)
  const open = id === Modals.LOGGED_TERMS_AND_POLICIES

  const handleClosePrimaryModal = () => {
    globalActions.modal.close()
  }

  const handleCloseSecondaryModal = () => setSecondaryModal(false)

  const handleCloseAll = () => {
    handleClosePrimaryModal()
    handleCloseSecondaryModal()
  }

  const items = [
    {
      id: 'id-1',
      title: 'Termos de uso',
      content: <AccordionContent description={MarkdownContent.TermsAgreementSummary} toggleSecondaryModal={() => setSecondaryModal('terms')} />
    },
    {
      id: 'id-2',
      title: 'Política de privacidade',
      content: <AccordionContent description={MarkdownContent.PrivacyPolicySummary} toggleSecondaryModal={() => setSecondaryModal('privacy')} />
    },
    {
      id: 'id-3',
      title: 'Política de cookies',
      content: <AccordionContent description={MarkdownContent.CookiesPolicySummary} toggleSecondaryModal={() => setSecondaryModal('cookies')} />
    }
  ]

  return (
    <>
       <ModalComponent open={open && !secondaryModal} onOpenChange={handleClosePrimaryModal}>
        <ModalComponent.Body className="sm:max-w-[800px]">
          <ModalComponent.Title>Termos de uso e Políticas de privacidade</ModalComponent.Title>
          {/* <ModalComponent.Subtitle>
            Os nossos termos de uso e políticas do Clickmax foram atualizados. Sem prejuízo da  leitura completa e atenciosa de todos os documentos, as principais alterações são:
          </ModalComponent.Subtitle> */}
          <div className='max-h-[405px] overflow-scroll'>
            <Accordion items={items} />
          </div>
          <ModalComponent.Footer className='justify-start' separator={false}>
            <Button className='btn btn-primary' onClick={handleClosePrimaryModal}>Fechar</Button>
          </ModalComponent.Footer>
        </ModalComponent.Body>
      </ModalComponent>

      <PoliticalModals.ModalPrivacy open={secondaryModal === 'privacy'} handleClose={handleCloseAll} backAction={handleCloseSecondaryModal} />
      <PoliticalModals.ModalTermsOfAgreement open={secondaryModal === 'terms'} handleClose={handleCloseAll} backAction={handleCloseSecondaryModal} />
      <PoliticalModals.ModalCookies open={secondaryModal === 'cookies'} handleClose={handleCloseAll} backAction={handleCloseSecondaryModal} />
    </>
  )
}
