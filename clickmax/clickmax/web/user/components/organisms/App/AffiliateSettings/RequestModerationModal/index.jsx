'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { Modal, Button } from '@clickmax/ui'
import { useParams, useRouter } from 'next/navigation'
import { Checkbox } from '@/components/atoms'
import { useState } from 'react'

export default function RequestModerationModal () {
  const t = useTranslations('AffiliatesSettings.RequestModeration')
  const t2 = useTranslations('AffiliatesSettings.Body')

  const router = useRouter()
  const { projectSlug } = useParams()

  const [isCheck, setIsCheck] = useState(false)

  const { modal } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const confirmProduct = async () => {
    handleClose()
    globalActions.toast.open({
      title: t2('Toast.titleSuccess'),
      description: t2('Toast.descriptionSuccess'),
      type: 'success',
    })
    router.push(`/projects/${projectSlug}/edit/dashboard`)
  }

  return (
    <Modal.Root open={modal.id === Modals.REQUEST_MODERATION} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='min-w-[901px]'>
          <div className='w-full min-h-[364px] flex justify-between'>
            <p className='text-[22px] font-semibold text-black-base'>{t('title')}</p>
            <div className='w-full flex flex-col justify-between max-w-[520px]'>
              <div className='flex flex-col gap-8 w-full'>
                <p className='text-base font-semibold text-black-base'>{t('description')}</p>
                <p className='text-sm font-medium text-black-base'>{t('description2')}</p>
              </div>
              <div className='flex flex-col gap-7'>
                <hr />
                <div className='w-full flex justify-between items-center'>
                  <div className='w-full max-w-[295px] flex gap-2'>
                    <Checkbox
                      checked={isCheck}
                      onCheckedChange={checked => setIsCheck(checked)}
                    />
                    <p className='text-xs font-medium text-black-base'>{t('terms')}</p>
                  </div>
                  <Modal.Action>
                    <Button
                      size='large'
                      onClick={confirmProduct}
                      className='min-w-[166px]'
                      disabled={!isCheck}
                    >
                      {t('confirm')}
                    </Button>
                  </Modal.Action>
                </div>
              </div>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
