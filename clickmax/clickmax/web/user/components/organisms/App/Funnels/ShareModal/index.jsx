'use client'

import { Modal } from '@/components/molecules'
import { Modals, ShareFunnelSteps } from '@/constants'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import CopyLink from './CopyLink'
import { Spinner } from '@/components/atoms'
import { useParams } from 'next/navigation'
import { useEffect } from 'react'
import { useTranslations } from 'next-intl'
import { Button } from '@clickmax/ui'

function LoadingStatus ({ message }) {
  const t = useTranslations('Funnels.Share')

  return (
    <>
      <div>
        <Modal.Title className="text-heading font-bold">{t('title')}</Modal.Title>
        <Modal.Subtitle className="!text-subtitle !text-sm">{t('subtitle')}</Modal.Subtitle>
      </div>
      <Modal.Content className="flex flex-col items-center justify-center mt-6 gap-4">
        <p className='text-sm text-heading font-bold'>{message}</p>
        <Spinner className="fill-primary-max" />
      </Modal.Content>
    </>
  )
}

export default function ShareModal () {
  const t = useTranslations('Funnels.Share')
  const { projectSlug } = useParams()

  const {
    modal: { id, info: funnelPath },
    shareFunnel: { step, generate },
    funnel: { refetch: refetchFunnel, show }
  } = useSnapshot(globalStore)

  const handleClose = () => {
    globalActions.modal.close()
    globalActions.shareFunnel.clearVerify()
  }

  const content = {
    [ShareFunnelSteps.COPY_LINK]: <CopyLink />
  }

  useEffect(() => {
    if (id !== Modals.SHARE_FUNNEL) {
      return
    }

    if (funnelPath) {
      globalActions.funnel.show({ funnelPath, projectSlug })
    }
  }, [id, refetchFunnel, funnelPath, projectSlug])

  return (
    <Modal open={id === Modals.SHARE_FUNNEL} onOpenChange={handleClose}>
      <Modal.Body className="sm:max-w-[680px] min-h-[602px] flex flex-col justify-between">
        {!(generate.isLoading || show.isLoading) && content[step]}

        {(generate.isLoading || show.isLoading) && <LoadingStatus message={t('loading')} />}

        <div>
          <Modal.Footer>
            <Button className="btn-outlined" onClick={handleClose}>
              {t('close')}
            </Button>
          </Modal.Footer>
        </div>
      </Modal.Body>
    </Modal>
  )
}
