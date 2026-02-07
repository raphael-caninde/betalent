'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal, Button } from '@clickmax/ui'
import { Checkbox } from '@/components/atoms'
import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

export default function InactiveModal () {
  const t = useTranslations('AffiliatesSettings.AlertModal')
  const router = useRouter()
  const { projectSlug } = useParams()

  const [acceptTerms, setAcceptTerms] = useState(false)

  const {
    modal,
    affiliatesConfigs,
    project: {
      show: { data },
    },
  } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const handleConfigActivation = async () => {
    const { isSuccess } = await globalActions.affiliatesConfigs.handleConfigActivation({ isActive: false, projectId: data?.id })

    if (isSuccess) {
      router.push(`/projects/${projectSlug}/edit/dashboard`)
    }
  }

  return (
    <Modal.Root open={modal.id === Modals.INACTIVE_AFFILIATION_MODAL} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-6 w-full max-w-[512px]'>
          <img src='/images/affiliates/alert.png' className='min-w-[200px]' />
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description className='max-w-[352px] text-sm font-medium text-gray-500'>{t('description')}</Modal.Description>
          <div className='w-full flex justify-center gap-4'>
            <Checkbox
              checked={acceptTerms}
              onCheckedChange={checked =>
                setAcceptTerms(checked)
              }
            />
            <p className='text-xs font-medium text-black-base max-w-[252px]'>{t('terms')}</p>
          </div>
          <div className='mt-8 flex justify-between gap-4'>
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className='min-w-[197px]'
                size='large'
                variant='outlined'
              >
                {t('cancel')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size='large'
                className={'min-w-[197px]'}
                colorScheme='red'
                isLoading={affiliatesConfigs.handleConfigActivation.isLoading}
                disabled={!acceptTerms || affiliatesConfigs.handleConfigActivation.isLoading}
                onClick={handleConfigActivation}
              >
                {t('inactive')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
