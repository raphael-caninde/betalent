'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { Modal, Button, Icons } from '@clickmax/ui'
import { useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function DeleteAccountModal () {
  const t = useTranslations('Profile.DeleteAccount.DeleteModal')
  const router = useRouter()

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const { modal, seller: { showBuyerPurchases: { data } }, sales } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.seller.getBuyerPurchases()
  }, [])

  const handleClose = () => {
    globalActions.modal.close()
  }

  const onSubmit = async () => {
    const results = await Promise.all(
      data?.plans?.map(plan =>
        globalActions.sales.cancelSubscription({
          id: plan?.id,
          cancelSubscriptionBody: { reason: modal.info?.answer }
        })
      )
    )

    const allSuccess = results.every(result => result.isSuccess)

    if (allSuccess) {
      handleClose()

      const { loggedOut } = await globalActions.login.logout()

      if (loggedOut) {
        globalActions.user.replaceProfile()
        router.push('/login')
      }
    } else {
      results.forEach(({ isSuccess, error }) => {
        if (!isSuccess) {
          globalActions.toast.open({
            type: 'error',
            description: getMessage(error?.code, error?.field)
          })
        }
      })
    }
  }

  return (
    <Modal.Root open={modal.id === Modals.DELETE_ACCOUNT} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <Icons.Leads width={42} height={42} />
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description>{t('description')}</Modal.Description>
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
            <Button
              size='large'
              className='min-w-[160px] bg-[#A81914]'
              onClick={onSubmit}
              isLoading={sales.cancelSubscription.isLoading}
              disabled={sales.cancelSubscription.isLoading}
            >
              {t('delete')}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
