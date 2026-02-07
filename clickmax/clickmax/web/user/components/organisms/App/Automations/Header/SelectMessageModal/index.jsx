'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Button, Modal } from '@clickmax/ui'
import { Icons } from '@/components/atoms'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function SelectMessageModal () {
  const t = useTranslations('Automations.SelectMessageModal')
  const { modal } = useSnapshot(globalStore)
  const { projectSlug } = useParams()

  const handleClose = () => globalActions.modal.close()

  return (
    <Modal.Root open={modal.id === Modals.SELECT_MESSAGE} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-8 p-8 flex-row justify-between max-w-[938px] items-start min-w-[938px]'>
          <Modal.Cancel className='absolute -top-10 right-0'>
            <div className='w-6 h-6 flex justify-center items-center rounded-full leading-none'>
              <Icons.Close width={16} height={16} className='stroke-black-base' />
            </div>
          </Modal.Cancel>
          <Modal.Title className='max-w-[230px] text-start text-[27px] font-semibold text-black-base'>{t('title')}</Modal.Title>
          <div className='w-full max-w-[581px] flex flex-col gap-8'>
            <div className='w-full flex justify-between'>
              <div className='flex gap-4'>
                <Icons.Telegram />
                <div className='flex flex-col gap-4'>
                  <p className='text-sm font-semibold text-gray-700 leading-none'>Telegram</p>
                  <p className='text-sm font-medium text-gray-700 max-w-[340px]'>{t('telegramDescription')}</p>
                </div>
              </div>
              <Button variant='outlined' className='min-w-[166px] max-h-[40px] cursor-not-allowed'>{t('create')}</Button>
            </div>
            <hr />
            <div className='w-full flex justify-between'>
              <div className='flex gap-4'>
                <Icons.WhatsApp />
                <div className='flex flex-col gap-4'>
                  <p className='text-sm font-semibold text-gray-700 leading-none'>WhatsApp</p>
                  <p className='text-sm font-medium text-gray-700 max-w-[340px]'>{t('whatsAppDescription')}</p>
                </div>
              </div>
              <Modal.Action onClick={() => handleClose()} className='min-w-[166px]'>
                <Button variant='outlined' asChild className='flex items-center justify-center min-w-[166px] max-h-[40px] text-center'>
                  <Link href={`/projects/${projectSlug}/automations/messages/whatsapp/settings`} >
                    {t('create')}
                  </Link>
                </Button>
              </Modal.Action>
            </div>
            <hr />
            <div className='w-full flex justify-between'>
              <div className='flex gap-4'>
                <Icons.Email />
                <div className='flex flex-col gap-4'>
                  <p className='text-sm font-semibold text-gray-700 leading-none'>E-mail</p>
                  <p className='text-sm font-medium text-gray-700 max-w-[340px]'>{t('emailDescription')}</p>
                </div>
              </div>
              <Modal.Action onClick={() => handleClose()} className='min-w-[166px]'>
                <Button variant='outlined' asChild className='flex items-center justify-center min-w-[166px] max-h-[40px] text-center'>
                  <Link href={`/projects/${projectSlug}/automations/messages/email/settings`} >
                    {t('create')}
                  </Link>
                </Button>
              </Modal.Action>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root >
  )
}
