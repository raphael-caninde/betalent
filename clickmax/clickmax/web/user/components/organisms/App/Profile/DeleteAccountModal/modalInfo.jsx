'use client'

import { useCallback, useEffect, useState } from 'react'
import { Modal, Button } from '@clickmax/ui'
import { useTranslations } from 'next-intl'
import { useSnapshot } from 'valtio'

import { globalActions, globalStore } from '@/store'
import { cn } from '@/utils/classnames'
import { Modals } from '@/constants'
import { useErrors } from '@/hooks'

const reasonForExclusion = [
  {
    id: 1,
    value: 'Faltam funcionalidades',
    label: 'missingFeatures',
  },
  {
    id: 2,
    value: 'Acredito que outra plataforma seja melhor',
    label: 'anotherTool',
  },
  {
    id: 3,
    value: 'Não estou usando o suficiente',
    label: 'notUsing',
  },
  {
    id: 4,
    value: 'Desisti do meu negócio',
    label: 'giveUpMyBusiness',
  },
  {
    id: 5,
    value: 'Achei muito caro / não tenho condições',
    label: 'highPrice',
  },
  {
    id: 6,
    value: 'A plataforma tem muitos bugs',
    label: 'bugs',
  },
  {
    id: 7,
    value: 'Outro',
    label: 'other',
  }
]

export default function ModalInfo () {
  const t = useTranslations('Profile.DeleteAccount.ModalInfo')
  const tSelect = useTranslations('Profile.DeleteAccount.ModalInfo.Options')
  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const [selectedAnswer, setSelectedAnswer] = useState()

  const {
    seller: { showBalance },
    sales: { requestCancelSubscription },
    modal
  } = useSnapshot(globalStore)

  useEffect(() => {
    globalActions.seller.getBuyerPurchases()
  }, [])

  const handleClose = () => {
    globalActions.modal.close()
  }

  const onSubmit = useCallback(async () => {
    if (showBalance.data?.balance) {
      handleClose()
      globalActions.modal.open({ id: Modals.MODAL_WALLET })
      return
    }

    const { isSuccess, error } = await globalActions.sales.requestCancelSubscription({
      cancelSubscriptionBody: { reason: selectedAnswer }
    })

    if (isSuccess) {
      handleClose()

      window.location.href = 'https://cancelamento.clickmax.io/cancelamento'
    } else {
      globalActions.toast.open({ type: 'error', description: getMessage(error?.code, error?.field) })
    }
  }, [selectedAnswer])

  return (
    <Modal.Root open={modal.id === Modals.DELETE_INFO} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='bg-[#F8F9FA] gap-8 max-h-full'>
          <Modal.Title>{t('title')}</Modal.Title>
          <div className='flex flex-col gap-4 w-full'>
            {reasonForExclusion.map((reason) => {
              return (
                <button
                  key={reason.id}
                  className={cn('text-left rounded-2xl w-full p-4 bg-white border border-white cursor-pointer', {
                    'text-[#3510CA] border-[#3510CA]': selectedAnswer === reason.value,
                  })}
                  onClick={() => setSelectedAnswer(reason.value)}
                >
                  <span className='text-center text-heading text-sm font-medium font-manrope leading-tight'>
                    {tSelect(reason.label)}
                  </span>
                </button>
              )
            })}
          </div>
          <div className='flex flex-col justify-between gap-4 w-full'>
            <Modal.Cancel className='w-full'>
              <Button
                onClick={handleClose}
                className='min-w-full'
                variant='outlined'
                size='large'
              >
                {t('cancel')}
              </Button>
            </Modal.Cancel>
            <Button
              type='button'
              colorScheme='red'
              className='min-w-full'
              onClick={onSubmit}
              disabled={!selectedAnswer || requestCancelSubscription.isLoading}
              size='large'
            >
              {t('delete')}
            </Button>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
