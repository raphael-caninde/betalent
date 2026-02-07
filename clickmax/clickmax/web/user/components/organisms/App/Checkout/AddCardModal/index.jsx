'use client'

import { Modal } from '@/components/molecules'
import { Modals } from '@/constants'
import { modalActions } from '@/store/ducks/modal'
import { useSnapshot } from 'valtio'
import { CreditCard, Spinner } from '@/components/atoms'
import { globalActions, globalStore } from '@/store'
import { useCreditCardInfo, useErrors } from '@/hooks'
import { Button, Input, Label } from '@clickmax/ui'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { ProfileSchema } from '@/schemas'
import { useState } from 'react'
import { formatCardNumber } from '@/utils/formatCardNumber'
import { validateCreditCard } from '@/utils/validateCreditCard'
import { checkoutActions } from '@/store/ducks/checkout'
import { useTranslations } from 'next-intl'

export default function AddCardModal () {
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
    const {
      isSuccess,
      data: dataCard,
    } = await globalActions.checkout.tokenizeCard({
      card: {
        holder: data.cardName,
        number: data.cardNumber.replace(/\D/g, ''),
        expMonth: data.validity.substring(0, 2),
        expYear: `20${data.validity.slice(-2)}`,
        securityCode: data.cvv,
      },
      holder: {
        identification: {
          type: isCNPJCreditCard ? 'CNPJ' : 'CPF',
          number: data.cpfCnpjHolder.replace(/[^0-9]/g, ''),
        },
        name: data.cardName,
      },
    })

    if (isSuccess && dataCard) {
      const newData = {
        document: data.cpfCnpjHolder.replace(/[^0-9]/g, ''),
        cardToken: dataCard.token,
      }
      const { isSuccess, error } = await checkoutActions.createCard(newData)

      if (isSuccess) {
        handleClose()
        reset()
        checkoutActions.showCards()
        globalActions.toast.open({
          title: 'Cartão adicionado',
          description: 'Cartão adicionado com sucesso',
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
  })

  return (
    <>
      <script src='https://icarus.ticto.dev/embed/tokenize.js' async></script>
      <Modal open={id === Modals.ADD_CREDIT_CARD} onOpenChange={handleClose}>
        <Modal.Body className='sm:max-w-[1335px] sm:!p-0'>
          <Modal.Title className='font-semibold text-[#000000] pl-6 pt-6 pb-[33px] font-manrope border-b border-[#F0F2F8]'>
            Adicionar novo cartão
          </Modal.Title>
          <Modal.Close onClick={handleClose} />
          <form onSubmit={onSubmit} className='pt-8 pb-10 px-6 pr-6'>
            <Modal.Content className='mb-8'>
              <Modal.Title className='font-semibold font-manrope'>
                Dados do cartão
              </Modal.Title>
              <Modal.Subtitle
                containerClass='mt-6'
                className='md:text-sm font-semibold font-manrope text-[#61666D]'
              >
                Adicione novo método de pagamento
              </Modal.Subtitle>
            </Modal.Content>
            <Modal.Content className='flex justify-between'>
              <Modal.Content className='max-w-[338.41px] mt-[26px]'>
                <CreditCard
                  cardName={watch('cardName')}
                  cardNumber={watch('cardNumber')}
                  expiryDate={watch('validity')}
                  cvv={watch('cvv')}
                  info={cardInfo}
                  rotateCard={onFocusCVV}
                />
                <div className='w-full flex justify-center items-center pt-12'>
                  <img alt='cartões' src='/images/brands.png' />
                </div>
              </Modal.Content>

              <div className='w-full max-w-[884.59px]'>
                <div className='w-full flex flex-wrap gap-4'>
                  <div className='w-full flex flex-wrap gap-4'>
                    <Label
                      className='text-sm font-semibold font-manrope'
                      htmlFor='cardName'
                    >
                      Nome do titular do cartão
                    </Label>
                    <Input.Field
                      error={'cardName' in errors}
                      name='cardName'
                      placeholder='Nome do titular'
                      {...register('cardName')}
                    />
                  </div>
                  <div className='w-full flex flex-wrap gap-4'>
                    <Label
                      className='text-sm font-semibold font-manrope'
                      htmlFor='cpfCnpjHolder'
                    >
                      CPF / CNPJ do titular do cartão
                    </Label>
                    <Input.Pattern
                      error={'cpfCnpjHolder' in errors}
                      name='cpfCnpjHolder'
                      format={
                        isCNPJCreditCard
                          ? '##.###.###/####-##'
                          : '###.###.###-###'
                      }
                      placeholder='000.000.000-00'
                      onChange={(event) => {
                        setValue('cpfCnpjHolder', event.target.value)
                      }}
                    />
                  </div>
                  <div className='w-full max-w-[672.59px] flex flex-wrap gap-4'>
                    <Label
                      className='text-sm font-semibold font-manrope'
                      htmlFor='cardNumber'
                    >
                      Número do Cartão
                    </Label>
                    <div className='flex w-full'>
                      <Input.Pattern
                        error={creditCardError}
                        name='cardNumber'
                        format={
                          formatCardNumber(cardInfo?.lenghts, cardInfo?.gaps) ||
                          '#### #### #### ####'
                        }
                        placeholder='0000 0000 0000 0000'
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
                  <div className='md:max-w-[104px] flex flex-wrap gap-4'>
                    <Label
                      className='text-sm font-semibold font-manrope'
                      htmlFor='validity'
                    >
                      Validade
                    </Label>
                    <Input.Pattern
                      error={'validity' in errors}
                      name='validity'
                      format='##/##'
                      mask='_'
                      placeholder='MM/AA'
                      className='text-center'
                      {...register('validity')}
                    />
                  </div>
                  <div className='md:max-w-[76px] flex flex-wrap gap-4'>
                    <Label
                      className='text-sm font-semibold font-manrope'
                      htmlFor='cvv'
                    >
                      CVV
                    </Label>
                    <Input.Pattern
                      error={'cvv' in errors}
                      name='cvv'
                      onFocus={() => setOnFocusCVV(true)}
                      format={'#'.repeat(cardInfo?.cvv) || '###'}
                      mask='_'
                      placeholder={'0'.repeat(cardInfo?.cvv) || '000'}
                      {...register('cvv')}
                      onBlur={() => setOnFocusCVV(false)}
                    />
                  </div>
                </div>
              </div>
            </Modal.Content>
            <Modal.Footer separator={false} className='sm:mt-16'>
              <Button type='submit' className='bg-primary-ultra max-w-[166px]'>
                {createCard.isLoading || tokenizeCard.isLoading
                  ? (
                  <Spinner className='w-5 h-5 m-auto' />
                    )
                  : (
                      'Concluir'
                    )}
              </Button>
              <Button
                className='btn-outlined max-w-[166px]'
                onClick={handleClose}
              >
                Fechar
              </Button>
            </Modal.Footer>
          </form>
        </Modal.Body>
      </Modal>
    </>
  )
}
