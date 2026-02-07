'use client'

import { Button, Modal } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'
import Image from 'next/image'
import Link from 'next/link'

import { globalActions, globalStore } from '@/store'
import { Modals } from '@/constants'

export function ModalBankDetails () {
  const t = useTranslations('WelcomePartner.ModalBankDetails')

  const {
    modal,
  } = useSnapshot(globalStore)

  const modalIsOpen = modal.id === Modals.NOT_SELLER

  const handleClose = () => {
    globalActions.modal.close()
  }

  return (
    <Modal.Root open={modalIsOpen} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='w-[90vw] max-w-[450px] data-[state=open]:animate-content-show px-12 py-[34px] bg-white rounded-lg shadow border border-[#b3ff53]'>
          <div className='flex flex-col items-center'>
            <Image className='max-w-64 w-full h-auto' src='/images/welcome-partner/illustration-card.webp' alt='Ilustração de cartão' width={200} height={100} />
            <span className='text-center text-[#020005] text-2xl font-medium leading-snug mt-6 mb-2'>
              {t('title')}
            </span>

            <Link className='w-full mt-6 mb-3' href='/seller' target='_blank'>
              <Button
                className='w-full max-w-full bg-[#b3ff53] text-[#350fc9]'
                size='large'
              >
                {t('action')}
              </Button>
            </Link>

            <div className="flex flex-col items-center gap-3 rounded-md bg-yellow-200/60 px-3 py-6">
              <span className='text-center text-[#666c73] text-sm font-bold leading-tight'>
                {t('text1')}
              </span>
              <span className='text-center text-[#666c73] text-sm font-normal leading-tight'>
                {t('text2')}
              </span>
              <span className='text-center text-[#666c73] text-sm font-normal leading-tight'>
                {t('text3')}
                <a
                  className='underline text-[#020005] text-sm font-normal leading-tight cursor-pointer'
                  onClick={() => window.location.reload()}
                >
                  {t('link')}
                </a>
              </span>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
