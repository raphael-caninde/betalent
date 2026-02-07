'use client'

import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { Icons } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'

export default function ExceededModal () {
  const t = useTranslations('Exceeded')

  const { modal } = useSnapshot(globalStore)

  const mensagens = {
    Webhooks: {
      title: t('Webhooks'),
      icon: (
        <Icons.Webhooks
          width={40}
          height={40}
          className='transition-colors stroke-heading'
        />
      ),
    },
    Domains: {
      title: t('Domains'),
      icon: (
        <Icons.Network
          width={40}
          height={40}
          className='transition-colors stroke-heading'
        />
      ),
    },
    Funnels: {
      title: t('Funnels'),
      icon: (
        <Icons.FunnelFilter
          width={40}
          height={40}
          className='transition-colors stroke-heading'
        />
      ),
    },
    Pages: {
      title: t('Pages'),
      icon: (
        <Icons.Device
          width={40}
          height={40}
          className='transition-colors stroke-heading'
        />
      ),
    },
    Projects: {
      title: t('Projects'),
      icon: (
        <Icons.Project
          width={40}
          height={40}
          className='transition-colors stroke-heading'
        />
      ),
    },
  }

  const handleClose = () => globalActions.modal.close()

  // const handleClick = () => {
  //   handleClose()
  //   router.push('/plans')
  // }

  return (
    <Modal open={modal.id === Modals.PLAN_EXCEEDED} onOpenChange={handleClose}>
      <Modal.Body className='sm:max-w-[400px] p-8'>
        <div className='w-full flex justify-center pb-8'>
          {mensagens[modal?.info?.type]?.icon}
        </div>
        <Modal.Title className='text-heading text-center max-w-[219px] m-auto text-xl font-semibold pb-16'>
          {mensagens[modal?.info?.type]?.title}
        </Modal.Title>
        <div className='w-full flex justify-between'>
          <Button
            className='w-full  btn-outlined max-w-[160px]'
            onClick={handleClose}
          >
            {t('Close')}
          </Button>
          {/* <Button onClick={handleClick} className='max-w-[160px] h-auto'>
            {t('More')}
          </Button> */}
          <a className='btn btn-primary min-w-[166px] text-center' href="https://api.whatsapp.com/send/?phone=5531995418841&text&type=phone_number&app_absent=0" target="_blank" rel="noopener noreferrer">
              {t('More')}
          </a>
        </div>
      </Modal.Body>
    </Modal>
  )
}
