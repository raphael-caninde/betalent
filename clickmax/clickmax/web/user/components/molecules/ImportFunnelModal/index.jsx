'use client'

import { Modal } from '@/components/molecules'
import { Modals, Sizes } from '@/constants'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import ChooseProject from './ChooseProject'
import { Icons } from '@/components/atoms'
import ChooseDomain from './ChooseDomain'
import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import buildPayload from '@/utils/buildPayload'
import { Button } from '@clickmax/ui'
import Link from 'next/link'
import { useTranslations } from 'next-intl'

function ImportFunnelModal () {
  const {
    modal: { id },
    shareFunnel: share,
  } = useSnapshot(globalStore)

  const handleClose = () => {
    globalActions.modal.close()
    globalActions.shareFunnel.clearVerify()
  }

  const currentStep = share.step

  const content = {
    CHOOSE_PROJECT: <ChooseProject handleClose={handleClose} />,
    CHOOSE_DOMAIN: <ChooseDomain handleClose={handleClose} />,
  }

  useEffect(() => {
    const keys = ['column', 'order', 'projectId', 'origin', 'status']

    globalActions.domain.listAll(buildPayload(keys, null))
    globalActions.project.allProjectList()
  }, [])

  return (
    <Modal open={id === Modals.IMPORT_FUNNEL} onOpenChange={handleClose}>
      <Modal.Body className='sm:max-w-[560px]'>
        {content[currentStep]}
      </Modal.Body>
    </Modal>
  )
}

function Error () {
  const {
    modal: { id, info },
  } = useSnapshot(globalStore)

  const t = useTranslations('ImportFunnel.InvalidLink')

  const router = useRouter()

  const handleClose = () => {
    globalActions.modal.close()
    router.push('/projects')
  }

  const isOwnFunnelError = info?.error === 'cannot import own funnel'

  return (
    <Modal open={id === Modals.IMPORT_FUNNEL_ERROR} onOpenChange={handleClose}>
      <Modal.Body className='sm:max-w-[396px]'>
        <Modal.Title className='text-heading font-bold' size={Sizes.BASE}>
          {isOwnFunnelError ? t('ownTitle') : t('title')}
        </Modal.Title>
        <Modal.Subtitle className='!text-subtitle !text-sm mt-6'>
          {isOwnFunnelError ? t('ownDescription') : t('description')}
        </Modal.Subtitle>

        <Modal.Footer>
          <Button className='min-w-[168px]' variant='outlined' onClick={handleClose}>
            {t('close')}
          </Button>
        </Modal.Footer>
      </Modal.Body>
    </Modal>
  )
}

function Access () {
  const {
    modal: { id },
  } = useSnapshot(globalStore)

  const router = useRouter()
  const t = useTranslations('ImportFunnel.Access')

  const handleClose = () => {
    globalActions.modal.close()
    globalActions.shareFunnel.clearVerify()
    router.push('/projects')
  }

  return (
    <Modal open={id === Modals.IMPORT_FUNNEL_ACCESS} onOpenChange={handleClose}>
      <Modal.Body className='sm:max-w-[400px] p-8'>
        <div className='w-full flex justify-center pb-8'>
          <Icons.FunnelFilter
            width={40}
            height={40}
            className='transition-colors stroke-heading'
          />
        </div>
        <Modal.Title
          className='text-heading text-center max-w-[300px] m-auto text-xl font-semibold pb-16'
        >
          {t('noAccess')}
        </Modal.Title>
        <div className='w-full flex justify-between'>
          <Button
            className='w-full max-w-[160px]'
            variant='outlined'
            onClick={handleClose}
          >
            {t('close')}
          </Button>
          <Link href='/profile/payments' className='w-full max-w-[160px]'>
            <Button className='max-w-full h-full'>{t('knowMore')}</Button>
          </Link>
        </div>
      </Modal.Body>
    </Modal>
  )
}

export default Object.assign(ImportFunnelModal, {
  Access,
  Error,
})
