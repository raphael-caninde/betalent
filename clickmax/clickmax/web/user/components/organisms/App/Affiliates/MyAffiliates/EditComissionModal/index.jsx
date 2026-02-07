'use client'

import { Modals } from '@/constants'
import { useSnapshot } from 'valtio'
import { useFormatter, useTranslations } from 'next-intl'
import { globalActions, globalStore } from '@/store'
import { useErrors } from '@/hooks'
import { Modal, Button, Input } from '@clickmax/ui'
import { useEffect, useState } from 'react'
import { Icons } from '@/components/atoms'

export default function EditComissionModal () {
  const t = useTranslations('MyAffiliates.Edit')
  const { modal, affiliates } = useSnapshot(globalStore)
  const format = useFormatter()

  const [commissions, setCommissions] = useState()

  useEffect(() => {
    if (modal?.info?.offers) {
      const mappedCommissions = modal.info.offers.map(({ affiliationId, affiliateCommission, name, price }) => ({
        name,
        price,
        affiliationId,
        commission: affiliateCommission,
      }))
      setCommissions(mappedCommissions)
    }
  }, [modal?.info?.offers])

  const errorMessages = useTranslations('Error')

  const { getMessage } = useErrors(errorMessages)

  const handleClose = () => globalActions.modal.close()

  const onSubmit = async () => {
    const { isSuccess, error } = await globalActions.affiliates.updateCommission(commissions)

    if (isSuccess) {
      globalActions.toast.open({
        title: t('Toast.title'),
        description: t('Toast.description'),
        type: 'success',
      })
      handleClose()
      return
    }

    globalActions.toast.open({
      type: 'error',
      description: getMessage(error?.code, error?.field),
    })
  }

  return (
    <Modal.Root open={modal.id === Modals.EDIT_COMMISION} onOpenChange={handleClose}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className='gap-8'>
          <div>
            <Icons.Commission />
          </div>
          <Modal.Title>{t('title')}</Modal.Title>
          <Modal.Description>{t('subtitle')}</Modal.Description>
          <div className='w-full flex flex-col gap-10'>
            {
              commissions && commissions.map((offer, index) => (
                <div key={offer.id} className='w-full flex flex-wrap gap-2'>
                  <div className='w-full flex justify-between items-center'>
                    <p className='text-sm font-medium text-black-base capitalize'>{offer.name}</p>
                    <p className='text-sm font-semibold text-black-base'>{format.number(offer.price / 100 || 0, {
                      style: 'currency',
                      currency: 'BRL',
                    })}</p>
                  </div>
                  <Input.Pattern
                    value={offer.commission}
                    format="###%"
                    onChange={(event) => {
                      const newCommission = Number(event.target.value.replace('%', '').trim())
                      setCommissions(prevState => prevState.map((item, idx) => idx === index ? { ...item, commission: newCommission } : item)
                      )
                    }}
                  />
                </div>
              ))
            }
          </div>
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
                disabled={affiliates.updateCommission.isLoading}
                isLoading={affiliates.updateCommission.isLoading}
                onClick={onSubmit}
              >
                {t('edit')}
              </Button>
            </Modal.Action>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
}
