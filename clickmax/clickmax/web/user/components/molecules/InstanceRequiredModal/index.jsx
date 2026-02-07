'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Button, Modal, Icons } from '@clickmax/ui'
import { useRouter } from 'next/navigation'

export default function InstanceRequiredModal () {
  const t = useTranslations('ConfigWhatsApp.InstanceRequiredModal')

  const { modal } = useSnapshot(globalStore)
  const router = useRouter()

  const handleClose = () => globalActions.modal.close()
  const handleBuyMachine = () => router.push('/profile/packages')

  return (
    <Modal.Root open={modal.id === Modals.INSTANCE_REQUIRED_MODAL} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay onClick={handleClose} />
        <Modal.Content className='w-full !max-w-[902px] items-start bg-[#F8F9FA] [&>div]:px-0 [&>div]:pb-0'>
          <Modal.Cancel className='absolute -top-10 right-0 flex items-center justify-center min-w-[24px] min-h-[24px] rounded-full bg-[#F9FAFB] ring-offset-white focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-1'>
            <Icons.Close width={10} height={10} />
          </Modal.Cancel>
          <Modal.Title className='pb-8'>
            {t('title')}
          </Modal.Title>
          <div className='flex w-full flex-col items-center gap-3 rounded-2xl px-6'>
            <p className='text-base text-black-base'>
              {t('description')}
            </p>

            <Button
              type='button'
              variant='solid'
              className='p-4'
              onClick={handleBuyMachine}
            >
              {t('button')}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
