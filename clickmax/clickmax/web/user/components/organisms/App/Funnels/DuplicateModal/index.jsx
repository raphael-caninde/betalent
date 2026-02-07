'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { triggerGTagEvent } from '@/utils/triggerGTagEvent'
import { Modal, Button, Icons } from '@clickmax/ui'
import { useParams } from 'next/navigation'

export default function DuplicateModal () {
  const t = useTranslations('Funnels.Duplicate')
  const { modal, funnel } = useSnapshot(globalStore)
  const { projectSlug } = useParams()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const handleClose = () => globalActions.modal.close()

  const handleDuplicate = async () => {
    const infoFunnel = {
      ...modal.info.funnel,
      type: modal.info.funnel.type || undefined,
      category: modal.info.funnel.category || undefined,
    }

    const { isSuccess, error } = await globalActions.funnel.create({
      projectSlug,
      templateId: modal.info.funnel.id,
      ...infoFunnel
    })

    if (isSuccess) {
      triggerGTagEvent('click', {
        event_label: 'CTA duplicar',
        event_category: 'funnels',
      })
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()
      return
    }

    if (error?.code === 'PLAN_EXCEEDED') {
      globalActions.modal.open({
        id: Modals.PLAN_EXCEEDED,
        info: { type: 'Funnels', ...error },
      })
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  return (
    <Modal.Root open={modal.id === Modals.DUPLICATE_FUNNEL} onOpenChange={handleClose}>
      <Modal.Portal>
      <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.CheckCircleOutline />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description>{t('subtitle1')}</Modal.Description>
          <div className='mt-8 flex justify-between gap-4'>
            <Modal.Cancel>
              <Button
                onClick={handleClose}
                className='w-full min-w-[160px] max-w-[160px]'
                size='large'
                variant='outlined'
                >
                {t('cancel')}
              </Button>
            </Modal.Cancel>
            <Modal.Action>
              <Button
                size='large'
                className='w-full min-w-[160px] max-w-[160px]'
                disabled={funnel.create.isLoading}
                onClick={handleDuplicate}>
                {' '}
                {funnel.create.isLoading
                  ? (
                  <Spinner className='w-5 h-5' />
                    )
                  : (
                      t('duplicate')
                    )}
                </Button>
              </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
