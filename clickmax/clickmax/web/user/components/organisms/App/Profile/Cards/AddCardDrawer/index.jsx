'use client'

import { Drawer } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { globalActions, globalStore } from '@/store'
import { CreditCard } from '@/components/atoms'
import { useTranslations } from 'next-intl'
import { useState } from 'react'
import { checkoutActions } from '@/store/ducks/checkout'
import { Button, Input, Label, Spinner } from '@clickmax/ui'
import { useCreditCardInfo, useErrors } from '@/hooks'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ProfileSchema } from '@/schemas'
import { formatCardNumber } from '@/utils/formatCardNumber'
import { validateCreditCard } from '@/utils/validateCreditCard'

export default function AddCardDrawer () {
  const t = useTranslations('Profile.Drawers.AddCreditCard')

  const { cardInfo, getCardInfo } = useCreditCardInfo()
  const handleClose = () => modalActions.close()
  const [onFocusCVV, setOnFocusCVV] = useState(false)
  const [creditCardError, setCreditCardError] = useState()
  const errorMessages = useTranslations('Error')
  const { getMessage } = useErrors(errorMessages)

  const {
    checkout: { createCard, tokenizeCard },
    modal: { id },
  } = useSnapshot(globalStore)

  const {
    handleSubmit,
    register,
    setValue,
    reset,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(ProfileSchema.payment),
    mode: 'all',
  })

  const documentCard = watch('cpfCnpjHolder')
  const isCNPJCreditCard = documentCard?.replace(/\D/g, '').length > 11

  const onSubmit = handleSubmit(async (data) => {
    const { isSuccess, data: dataCard } =
      await globalActions.checkout.generateCardHashInternal()

    if (isSuccess) {
      const gateway = dataCard.find(data => data.gateway === 'iopay')

      const { isSuccess, response } = await globalActions.checkout.tokenizeCard(
        gateway,
        data
      )

      if (isSuccess) {
        const { isSuccess, error } = await checkoutActions.createCard({
          token: response.id,
        })
        if (isSuccess) {
          handleClose()
          reset()
          checkoutActions.showCards()
          globalActions.toast.open({
            title: t('Toast.title'),
            description: t('Toast.description'),
            type: 'success',
          })
          return
        }

        handleClose()
        reset()
        globalActions.toast.open({
          type: 'error',
          description: getMessage(error?.code, error?.field),
        })
      }
    }
  })

  return (
    <Drawer open={id === Modals.ADD_CREDIT_CARD} onOpenChange={handleClose}>
      <Drawer.Body className="sm:max-w-[470px]">
        <Drawer.Title>{t('title')}</Drawer.Title>
        <Drawer.Content>
          <form onSubmit={onSubmit} className="flex flex-col gap-4">
            <CreditCard
              cardName={watch('cardName')}
              cardNumber={watch('cardNumber')}
              expiryDate={watch('validity')}
              cvv={watch('cvv')}
              info={cardInfo}
              rotateCard={onFocusCVV}
            />
            <div className="w-full flex flex-wrap gap-4">
              <div className="w-full flex flex-wrap gap-4">
                <Label
                  className="text-sm font-semibold font-manrope"
                  htmlFor="cardName"
                >
                  {t('name')}
                </Label>
                <Input.Field
                  error={'cardName' in errors}
                  name="cardName"
                  placeholder={t('name')}
                  {...register('cardName')}
                />
              </div>
              <div className="w-full flex flex-wrap gap-4">
                <Label
                  className="text-sm font-semibold font-manrope"
                  htmlFor="cpfCnpjHolder"
                >
                  {t('cpf')}
                </Label>
                <Input.Pattern
                  error={'cpfCnpjHolder' in errors}
                  name="cpfCnpjHolder"
                  format={
                    isCNPJCreditCard ? '##.###.###/####-##' : '###.###.###-###'
                  }
                  placeholder="000.000.000-00"
                  onChange={(event) => {
                    setValue('cpfCnpjHolder', event.target.value)
                  }}
                />
              </div>
              <div className="flex justify-between gap-4">
                <div className="w-full max-w-[672.59px] flex flex-wrap gap-4">
                  <Label
                    className="text-sm font-semibold font-manrope"
                    htmlFor="cardNumber"
                  >
                    {t('numberCard')}
                  </Label>
                  <div className="flex w-full">
                    <Input.Pattern
                      error={creditCardError}
                      name="cardNumber"
                      format={
                        formatCardNumber(cardInfo?.lenghts, cardInfo?.gaps) ||
                        '#### #### #### ####'
                      }
                      placeholder="0000 0000 0000 0000"
                      onChange={(event) => {
                        setValue('cardNumber', event.target.value)
                        getCardInfo(event.target.value)
                        setCreditCardError(
                          validateCreditCard(
                            watch('cardNumber'),
                            cardInfo?.lenghts
                          )
                        )
                      }}
                    />
                  </div>
                </div>
                <div className="md:max-w-[104px] flex flex-wrap gap-4">
                  <Label
                    className="text-sm font-semibold font-manrope"
                    htmlFor="validity"
                  >
                    {t('validity')}
                  </Label>
                  <Input.Pattern
                    error={'validity' in errors}
                    name="validity"
                    format="##/##"
                    mask="_"
                    placeholder="MM/AA"
                    className="text-center"
                    {...register('validity')}
                  />
                </div>
                <div className="md:max-w-[76px] flex flex-wrap gap-4">
                  <Label
                    className="text-sm font-semibold font-manrope"
                    htmlFor="cvv"
                  >
                    CVV
                  </Label>
                  <Input.Pattern
                    error={'cvv' in errors}
                    name="cvv"
                    onFocus={() => setOnFocusCVV(true)}
                    format={'#'.repeat(cardInfo?.cvv) || '###'}
                    mask="_"
                    placeholder={'0'.repeat(cardInfo?.cvv) || '000'}
                    {...register('cvv')}
                    onBlur={() => setOnFocusCVV(false)}
                  />
                </div>
              </div>
            </div>
            <Button
              type="submit"
              className="max-w-[266px] m-auto mt-20 flex justify-center items-center"
              disabled={createCard.isLoading || tokenizeCard.isLoading}
            >
              {createCard.isLoading || tokenizeCard.isLoading
                ? (
                <Spinner className="w-5 h-5 m-auto" />
                  )
                : (
                    t('create')
                  )}
            </Button>
            <Button
              className="btn btn-outlined min-w-[266px] m-auto"
              onClick={handleClose}
            >
              {t('cancel')}
            </Button>
          </form>
        </Drawer.Content>
      </Drawer.Body>
    </Drawer>
  )
}
