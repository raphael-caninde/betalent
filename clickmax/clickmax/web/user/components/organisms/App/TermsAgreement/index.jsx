'use client'

import { Button, Typography } from '@/components/atoms'
import { Accordion, Modal as ModalComponent, RadioGroup } from '@/components/molecules'
import { useEffect, useState } from 'react'
import { PoliticalModals } from '@/components/organisms/Auth'
import { globalActions } from '@/store'
import { useRouter } from 'next/navigation'
import { termsActions, termsStore } from '@/store/ducks/terms'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'

const TermsUseContent = ({ toggleSecondaryModal }) => {
  return (
    <>
      <span>
        Nisi pariatur ex esse sit irure veniam eu id consectetur pariatur aute voluptate. In reprehenderit mollit nostrud minim commodo et reprehenderit occaecat cillum nulla. Elit sunt exercitation mollit amet.Et aliqua aliqua laborum fugiat ea ad laborum qui. Culpa enim voluptate ullamco elit amet nostrud proident do nisi nisi. Veniam eiusmod ex laboris mollit. Nulla esse exercitation proident nulla proident officia mollit quis sint labore do. Eu sit esse ipsum dolor aliqua reprehenderit occaecat quis irure consequat ullamco non. Voluptate velit quis qui in laboris veniam qui.
      </span>
      <div className='my-6'>
        <button type='button' className='text-primary-max underline' onClick={toggleSecondaryModal}>Ler na integra</button>
      </div>
    </>
  )
}

export function Modal ({ defaultOpen }) {
  const t = useTranslations('TermsOfAgreement')
  const optionsButton = [
    {
      id: 'normal_cookie_policy',
      title: t('button1'),
    },
    {
      id: 'min_cookie_policy',
      title: t('button2'),
    },
  ]

  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [typeTerm, setTypeTerm] = useState(null)
  const [secondaryModal, setSecondaryModal] = useState(false)
  const [location, setLocation] = useState(null)

  const disableSubmit = !typeTerm || !location

  useEffect(() => {
    setOpen(defaultOpen)
  }, [])

  const handleCloseSecondaryModal = () => setSecondaryModal(false)
  const { isLoading } = useSnapshot(termsStore)

  const handleAccept = async () => {
    const payload = {
      url: window?.location?.href,
      type: typeTerm,
      accepted: !!typeTerm,
      metadata: {
        user_agent: window?.navigator?.userAgent,
        estimated_location: [location?.coords?.latitude, location?.coords?.longitude].join(',')
      }
    }
    const { isSuccess } = await termsActions.acceptTerms(payload)
    if (isSuccess) {
      setOpen(false)
      return
    }
    globalActions.toast.open({ title: t('Toast.title'), description: t('Toast.description'), type: 'error' })
  }

  useEffect(() => {
    if (open && !location) {
      navigator.geolocation.getCurrentPosition(position => setLocation(position))
    }
  }, [open, location])

  const items = [{
    id: 'id-1',
    title: t('title'),
    content: <TermsUseContent toggleSecondaryModal={() => setSecondaryModal('terms')} />
  },
  {
    id: 'id-2',
    title: t('title2'),
    content: <TermsUseContent toggleSecondaryModal={() => setSecondaryModal('privacy')} />
  },
  {
    id: 'id-3',
    title: t('title3'),
    content: <TermsUseContent toggleSecondaryModal={() => setSecondaryModal('cookies')} />
  }]

  return (
    <>
      <ModalComponent open={open && !secondaryModal} onOpenChange={() => {}}>
        <ModalComponent.Body className="sm:max-w-[800px]">
          <ModalComponent.Title>{t('Modal.title')}</ModalComponent.Title>
          <ModalComponent.Subtitle>
          {t('Modal.subtitle')}
          </ModalComponent.Subtitle>
          <div className='max-h-[405px] overflow-scroll'>
            <Accordion items={items} />
            <div className='mt-6'>
              <RadioGroup itens={optionsButton} value={typeTerm} onChange={setTypeTerm} />
            </div>
            <Typography.Body className='text-subtitle'>
            {t('Modal.body')}
            </Typography.Body>
          </div>
          <ModalComponent.Footer className='justify-between'>
            <Button className='btn btn-primary' disabled={disableSubmit} onClick={handleAccept} isLoading={isLoading}>{t('Modal.save')}</Button>
            <Button className="btn btn-outlined" onClick={async () => {
              const { loggedOut } = await globalActions.login.logout()

              if (loggedOut) {
                router.push('/login')
              }
            }}>{t('Modal.close')}</Button>
          </ModalComponent.Footer>
        </ModalComponent.Body>
      </ModalComponent>
      <PoliticalModals.ModalPrivacy open={secondaryModal === 'privacy'} handleClose={handleCloseSecondaryModal} />
      <PoliticalModals.ModalCookies open={secondaryModal === 'cookies'} handleClose={handleCloseSecondaryModal} />
      <PoliticalModals.ModalTermsOfAgreement open={secondaryModal === 'terms'} handleClose={handleCloseSecondaryModal} />
    </>
  )
}
