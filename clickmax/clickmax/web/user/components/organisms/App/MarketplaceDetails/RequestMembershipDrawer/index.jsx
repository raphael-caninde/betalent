'use client'

import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/molecules/Sheet'
import { Drawers } from '@/constants'
import { useErrors } from '@/hooks'
import { globalActions, globalStore } from '@/store'
import { Button, TextArea } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { useSnapshot } from 'valtio'

export default function RequestMembershipDrawer () {
  const t = useTranslations('Marketplace.Body.RequestMembership')
  const [requestMessage, setRequestMessage] = useState('')
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { modal, marketplace } = useSnapshot(globalStore)

  const handleClose = () => globalActions.modal.close()

  const onSubmit = async () => {
    const { isSuccess, error } = await globalActions.marketplace.createProjectAffiliation({
      projectId: modal.info?.id,
      requestMessage
    })

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()

      return
    }

    if (error.message.includes('Affiliation request for project with ID') || error.message.includes('Pending/approved')) {
      globalActions.toast.open({ type: 'error', description: t('requestAlreadyExists') })
      handleClose()

      return
    }

    globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
  }

  return (
    <Sheet open={modal.id === Drawers.REQUEST_MEMBERSHIP} onOpenChange={handleClose}>
      <SheetContent className='h-full flex flex-col justify-between items-center'>
        <div className='w-full flex flex-col gap-10'>
          <SheetHeader className='gap-2'>
            <p className='text-[9px] font-semibold text-black-base'>{t('title')}</p>
            <SheetTitle>
              {modal.info?.name}
            </SheetTitle>
          </SheetHeader>

          <hr />

          <div className='w-full flex flex-col gap-14'>
            <div className='w-full flex flex-col gap-4'>
              <p>{t('label')}</p>
              <p className='text-sm font-medium text-gray-700'>{t('description')}</p>
            </div>

            <TextArea
              placeholder={t('fieldPlaceholder')}
              maxLength={160}
              onValueChange={value =>
                setRequestMessage(value)
              }
            />
          </div>
        </div>
        <div className='flex flex-col gap-4 items-center'>
          <Button onClick={onSubmit} disabled={!requestMessage} isLoading={marketplace.createProjectAffiliation.isLoading} className="min-w-[286px] py-4 px-6 flex justify-center items-center">
            {t('request')}
          </Button>
          <Button onClick={handleClose} type='button' variant='outlined' className='ring-0'>
            {t('cancel')}
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
