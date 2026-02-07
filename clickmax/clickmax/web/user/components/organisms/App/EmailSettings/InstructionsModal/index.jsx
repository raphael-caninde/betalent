'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Button, Modal, Icons as IconDs } from '@clickmax/ui'
import Link from 'next/link'

export default function InstructionsModal () {
  const t = useTranslations('ConfigEmail.Body.Modal')
  const { modal } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  return (
    <Modal.Root open={modal.id === Modals.INSTRUCTIONS_EMAIL} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-8 px-12 pt-10 pb-16 flex min-w-[1266px] max-w-[1266px] w-[1266px] min-h-[690px] max-h-[690px] items-start bg-[#F8F9FA]'>
          <Modal.Cancel className='absolute top-10 left-10'>
            <div className='w-6 h-6 flex justify-center items-center rounded-full leading-none'>
              <IconDs.Close />
            </div>
          </Modal.Cancel>
          <Modal.Title className='text-start text-[24px] font-semibold ml-[53px] text-black-base -tracking-[0.48px]'>{t('title')}</Modal.Title>
          <div className='w-full flex gap-10 justify-between'>
            <div className='w-full flex flex-col justify-between px-[26px] pt-9 pb-[77px] bg-white rounded-2xl'>
              <p className='text-start text-[22px] font-semibold text-black-base -tracking-[0.48px]'>{t('subtitle')}</p>
              <ul className='flex flex-col gap-y-6 mt-10'>
                <li className='flex gap-4'>
                  <span className='flex rounded-xl w-[32px] h-[32px] items-center justify-center text-center text-base text-gray-900 leading-[150%]'>1</span>
                  <p className='text-sm text-gray-900 leading-[150%]'>{t('step1')}</p>
                </li>
                <li className='flex gap-4'>
                  <span className='flex rounded-xl w-[32px] h-[32px] items-center justify-center text-center text-base text-gray-900 leading-[150%]'>2</span>
                  <p className='text-sm text-gray-900 leading-[150%]'>{t('step2')}</p>
                </li>
                <li className='flex gap-4'>
                  <span className='flex rounded-xl w-[32px] h-[32px] items-center justify-center text-center text-base text-gray-900 leading-[150%]'>3</span>
                  <p className='text-sm text-gray-900 leading-[150%]'>{t('step3')}</p>
                </li>
                <li className='flex gap-4'>
                  <span className='flex rounded-xl w-[32px] h-[32px] items-center justify-center text-center text-base text-gray-900 leading-[150%]'>4</span>
                  <p className='text-sm text-gray-900 leading-[150%]'>{t('step4')}</p>
                </li>
                <li className='flex gap-4'>
                  <span className='flex rounded-xl w-[32px] h-[32px] items-center justify-center text-center text-base text-gray-900 leading-[150%]'>5</span>
                  <p className='text-sm text-gray-900 leading-[150%]'>{t('step5')}</p>
                </li>
              </ul>
              <Button asChild variant='solid' className='flex items-center justify-center min-w-[240px] max-h-[40px] mt-[46px]'>
                <Link href='/domains'>
                  {t('button')}
                </Link>
              </Button>
            </div>

            <div className='w-full flex flex-col pl-[26px] pr-[82px] pt-9 pb-[67px] bg-white rounded-2xl'>
              <p className='text-start text-[22px] font-semibold text-black-base -tracking-[0.48px]'>{t('subtitle2')}</p>
              <p className='flex flex-col gap-2 text-gray-900 text-sm leading-[150%] pt-10'>
                <span>{t('description')}</span>
                <span>{t('description2')}</span>
                <span>{t('description3')}</span>
              </p>
            </div>

          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root >
  )
}
