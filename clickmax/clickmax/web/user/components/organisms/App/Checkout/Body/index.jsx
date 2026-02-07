'use client'

import { Button, Icons, Select, Skeleton } from '@clickmax/ui'
import { CheckoutSchema } from '@/schemas'
import { globalActions, globalStore } from '@/store'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Typography, Icons as Icon } from '@/components/atoms'
import { useEffect, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { useSnapshot } from 'valtio'
import { cn } from '@/utils/classnames'
import { formatNumber } from '@/utils/formatNumber'
import { modalActions } from '@/store/ducks/modal'
import { Modals } from '@/constants'
import { base64DecodeUrl } from '@bilhon/safe-url'
import { checkoutActions } from '@/store/ducks/checkout'
import Link from 'next/link'
import DeleteCard from '../DeleteCardModal'
import AddCardModal from '../AddCardModal'
import { PoliticalModals } from '@/components/organisms/Auth'
import SuccessPaymentModal from '../SuccessPaymentModal'
import { RadioGroupCards } from '@/components/molecules'

export default function CheckoutPage () {
  const {
    handleSubmit,
    setValue,
    formState: { errors },
    watch,
  } = useForm({
    resolver: zodResolver(CheckoutSchema.payment),
    mode: 'all',
  })

  const router = useRouter()
  const query = useSearchParams()

  const [queryParamsObj, setQueryParamsObj] = useState(undefined)

  useEffect(() => {
    try {
      setQueryParamsObj(base64DecodeUrl(query.get('j')))
    } catch (error) {
      setQueryParamsObj({})
    }
  }, [query])

  const {
    checkout: {
      plans,
      showCards,
      defaultCard,
      createCard,
      deleteCreditCard,
      payment,
      plansPublic: { isSuccess, data, firtsLoading },
      checkInstallments: { firtsLoading: InstallmentsLoading, isLoading },
    },
  } = useSnapshot(globalStore)

  const [plan, setPlan] = useState([])
  const [installment, setInstallment] = useState([])
  const [creditCard, setCreditCard] = useState([])
  const [selectedPlan, setSelectedPlan] = useState()
  const [isDeclare, setIsDeclare] = useState(false)
  const [discount, setDiscount] = useState()
  const toggleDefaultCard = async (e) => {
    await checkoutActions.defaultCard({
      cardId: e.target.value,
    })
  }

  useEffect(() => {
    checkoutActions.showCards()
  }, [createCard.isSuccess, defaultCard.isSuccess, deleteCreditCard.isSuccess])

  const onSubmit = handleSubmit(async (data) => {
    const selectedCard = creditCard.find(card => card.isDefault)
    if (isSuccess && selectedCard) {
      const newData = {
        planId: queryParamsObj?.planId,
        cardId: selectedCard.id,
        installments: data.installments,
      }
      const { isSuccess } = await globalActions.checkout.payment(newData)

      if (isSuccess && plans.data?.expired) {
        globalActions.modal.open({
          id: Modals.SUCCESS_PAYMENT,
        })
      } else if (isSuccess) {
        router.push('/profile/payments')
        globalActions.toast.open({
          title: 'Tudo certo com a sua compra!',
          description:
            'Todas as funcionalidades do plano escolhido já estão prontas para uso.',
          type: 'success',
        })
      } else {
        globalActions.toast.open({
          title: 'Erro ao concluir compra!',
          description: 'Não foi possivel concluir sua compra, tente novamente!',
          type: 'error',
        })
      }
    }
  })

  const toggleSelectePlan = (value) => {
    const newCard = { ...value, active: true }
    setSelectedPlan(newCard)
    const updatedCards = installment.map(card =>
      card.id === newCard.id ? newCard : { ...card, active: false }
    )

    setInstallment(updatedCards)
  }

  useEffect(() => {
    if (queryParamsObj) {
      if (!queryParamsObj.planId) {
        router.push('plans')
      }
    }
  }, [queryParamsObj])

  async function createPlans () {
    const selectPlan = data.find(plan => plan.id === queryParamsObj?.planId)
    const maxInstallments = queryParamsObj?.duration === 365 ? 12 : 6

    const { response } = await globalActions.checkout.checkInstallments({
      installments: maxInstallments,
      id: selectPlan?.id,
    })

    if (response.discount > 0) {
      setDiscount(response.discount)
    }

    const updatedCards = []

    response?.installment_values?.forEach((installmentObject) => {
      const installmentNumber = Object.keys(installmentObject)[0]
      const installmentValue = installmentObject[installmentNumber]

      updatedCards.push({
        id: installmentNumber,
        value: `${installmentNumber}x de ${formatNumber(installmentValue)}`,
        finalValue: formatNumber(
          installmentNumber * Math.round(installmentValue)
        ),
        active: false,
        fee: response?.fee,
      })
    })

    setInstallment(updatedCards)
    setPlan(selectPlan)
  }

  useEffect(() => {
    if (showCards.isSuccess) {
      const cards = showCards.data
        ?.map((card) => {
          if (card.brand) {
            return {
              id: card.id,
              value: card.id,
              brand: card.brand,
              lastDigits: card.lastDigits,
              isDefault: card.isDefault,
            }
          }
          return null
        })
        .filter(Boolean)

      const defaultCard = showCards.data.find(card => card.isDefault)

      if (defaultCard) {
        setValue('cardId', defaultCard.id)
      }

      setCreditCard(cards)
    }
  }, [showCards.isSuccess])

  useEffect(() => {
    if (isSuccess && queryParamsObj?.planId) {
      createPlans()
    }
    if (queryParamsObj) {
      setValue('planId', queryParamsObj.planId)
    }
  }, [data])

  useEffect(() => {
    globalActions.checkout.plansPublic()
  }, [])

  useEffect(() => {
    if (
      (plans.data?.level === 'advanced' && queryParamsObj?.type === 'basic') ||
      plans.data?.duration > queryParamsObj?.duration
    ) {
      router.push('/plans')
      globalActions.toast.open({
        title: 'Algo deu errado!',
        description:
          'Não foi possível acessar o plano. Entre em contato com o suporte.',
        type: 'error',
      })
    }
  }, [plans, queryParamsObj])

  const [modalOpened, setModalOpened] = useState(null)
  const termsOpen = modalOpened === 'terms'
  const privacyOpen = modalOpened === 'privacy'

  const handleCloseModal = () => setModalOpened(null)

  if (
    firtsLoading ||
    queryParamsObj === undefined ||
    InstallmentsLoading ||
    isLoading ||
    showCards.firtsLoading
  ) {
    return (
      <div className='mx-12 flex gap-[33px]'>
        <Skeleton className='w-full max-w-[40%] h-max min-h-[700px]' />
        <Skeleton className='w-full max-w-[40%] h-max min-h-[700px]' />
      </div>
    )
  }

  return (
    <div className='w-full flex flex-col h-max justify-start font-manrope'>
      <form
        onSubmit={onSubmit}
        className='w-full flex gap-[33px] justify-between px-6 mb-16'
      >
        <div className='w-full flex flex-wrap gap-6 min-h-screen rounded-lg'>
          <div className='flex flex-col w-full gap-14'>
            <div className='w-full flex flex-wrap gap-6 md:gap-8 text-heading rounded-lg'>
              <div className='w-full flex flex-wrap gap-8 px-6 py-8 bg-white rounded-2xl'>
                <label className='text-xl font-semibold' htmlFor='installments'>
                  Pagamento
                </label>
                <div className='w-full'>
                  {creditCard
                    ? (
                    <>
                      <RadioGroupCards
                        name='cards'
                        value={creditCard.find(card => card?.isDefault)}
                        options={creditCard}
                        onChange={toggleDefaultCard}
                      />
                      <div
                        className='flex gap-2 items-center cursor-pointer'
                        onClick={() =>
                          modalActions.open({ id: Modals.ADD_CREDIT_CARD })
                        }
                      >
                        <Icon.Plus
                          width={16}
                          height={16}
                          className='stroke-[#20009E]'
                        />
                        <p className='text-sm font-medium text-[#20009E]'>
                          Adicionar novo cartão
                        </p>
                      </div>
                    </>
                      )
                    : (
                    <div
                      onClick={() =>
                        modalActions.open({ id: Modals.ADD_CREDIT_CARD })
                      }
                      className='w-full flex justify-center items-center gap-4 p-6 rounded-2xl border border-details-line active:bg-details-focus cursor-pointer'
                    >
                      <Icons.PlusCircle
                        width={24}
                        height={24}
                        className='stroke-primary-ultra'
                      />
                      <Typography.Subtitle
                        size='sm'
                        className='text-primary-ultra'
                      >
                        Adicionar novo cartão
                      </Typography.Subtitle>
                    </div>
                      )}
                </div>
              </div>

              <div className='w-full flex flex-wrap gap-8 px-6 py-8 bg-white rounded-2xl'>
                <label className='text-xl font-semibold' htmlFor='installments'>
                  Parcelamento
                </label>
                <Select.Root
                  items={installment}
                  onSelectedItemChange={({ selectedItem }) => {
                    setValue('installments', selectedItem?.id)
                    toggleSelectePlan(selectedItem)
                  }}
                  selectedItem={selectedPlan}
                >
                  <div className='relative menu-scroll w-full'>
                    <Select.Button
                      placeholder='Selecione as parcelas'
                      hasError={'installments' in errors}
                      className={cn(
                        'border rounded-full border-[#B7C2D2] h-[56px] mb-[6px] p-6 flex items-center gap-4'
                      )}
                    >
                      {({ isOpen, selectedItem }) => (
                        <>
                          <p className='text-heading text-sm font-medium'>
                            {selectedItem
                              ? selectedItem?.value
                              : 'Selecione as parcelas'}
                          </p>
                          {
                            <Icons.ArrowDown
                              width={16}
                              height={16}
                              className={cn(
                                'stroke-subtitle',
                                !isOpen
                                  ? 'rotate-0 transition-transform'
                                  : 'rotate-180 transition-transform'
                              )}
                            />
                          }
                        </>
                      )}
                    </Select.Button>
                    <Select.List className='bg-white border rounded-2xl max-h-[250px] p-0'>
                      {({ highlightedIndex, getItemProps, items }) => (
                        <>
                          {items.map((item, index) => (
                            <li
                              className='cm-select-item h-[56px] truncate p-6 flex items-center gap-4'
                              key={item.id}
                              data-state={
                                highlightedIndex === index
                                  ? 'selected'
                                  : 'unselected'
                              }
                              {...getItemProps({
                                item: { id: item.id, value: item.value },
                                index,
                              })}
                            >
                              <div className='w-full text-start'>
                                <p className='text-heading text-sm font-medium'>
                                  {item.value}{' '}
                                  {index === 0
                                    ? '(sem juros)'
                                    : `(com ${item.fee}% de juros)`}
                                </p>
                              </div>
                              {item.active && (
                                <Icons.CheckCircle
                                  width={16}
                                  height={16}
                                  className='fill-primary-500'
                                />
                              )}
                            </li>
                          ))}
                        </>
                      )}
                    </Select.List>
                  </div>
                </Select.Root>
              </div>
            </div>
          </div>
        </div>

        <div className='sticky top-0 flex flex-col gap-6 min-h-[340px] text-heading w-full  md:p-0 md:pt-6'>
          <div className='w-full flex justify-between'>
            <h2 className='text-xl font-semibold leading-7'>Resumo</h2>
            <Link href='/plans' className='text-sm text-primary-max font-bold'>
              Mudar de plano
            </Link>
          </div>
          <div className='w-full h-[2px] bg-details-line' />
          <div className='w-full flex justify-between'>
            <div className='flex gap-4 md:gap-6'>
              <div
                className={cn(
                  'max-w-[72px] px-4 py-3 flex flex-wrap gap-[8px] items-center justify-center rounded-md bg-primary-ultra'
                )}
              >
                <Icon.MiniLogo />
                <div className='w-full h-[2px] bg-details-line' />
                <p className='text-[9px] font-semibold text-white'>
                  {queryParamsObj?.type === 'basic' ? 'Start' : 'PRO'}
                </p>
              </div>
              <div>
                <p className='text-base font-semibold'>
                  Plano{' '}
                  {queryParamsObj?.type === 'basic' ? 'Start' : 'PRO'}
                </p>
                <p className='text-sm font-medium text-subtitle'>
                  Acesso {' '}
                  {queryParamsObj?.duration === 365 ? 'de 12 meses' : 'mensal'}
                </p>
              </div>
            </div>
            <p className='text-base font-semibold'>
              {formatNumber(plan?.olderPrice)}
            </p>
          </div>
          {queryParamsObj?.duration === 365 && (
            <>
              <div className='w-full flex justify-between items-center'>
                <p className=' text-sm md:text-base font-semibold'>
                  Desconto de 30% no plano 12 meses
                </p>
                <p className=' text-sm md:text-base font-semibold text-[#A81914]'>
                  -{formatNumber(plan?.olderPrice - plan?.price)}
                </p>
              </div>
            </>
          )}
          {discount > 0 && (
            <>
              <div className='w-full flex justify-between items-center'>
                <p className=' text-sm md:text-base font-semibold'>
                  Desconto proporcional ao tempo de uso
                </p>
                <p className=' text-sm md:text-base font-semibold text-[#A81914]'>
                  -{formatNumber(discount)}
                </p>
              </div>
            </>
          )}
          {(queryParamsObj?.duration === 365 || discount > 0) && (
            <>
              <div className='w-full h-[2px] bg-details-line' />
              <div className='w-full flex justify-between items-center'>
                <p className='text-base font-semibold'>Subtotal</p>
                <p className='text-base font-semibold'>
                  {discount > 0
                    ? formatNumber(plan?.price - discount)
                    : formatNumber(plan?.price)}
                </p>
              </div>
            </>
          )}
          <div className='w-full h-[2px] bg-details-line' />
          <div className='w-full flex justify-between'>
            <p className='text-base font-semibold'>Você vai pagar</p>
            <div className='text-end'>
              <p className=' text-2xl font-semibold text-primary-ultra pb-4'>
                {selectedPlan?.value || installment[0]?.value}
              </p>
              <p className='text-sm font-medium'>
                Valor total{' '}
                {selectedPlan?.finalValue
                  ? selectedPlan?.finalValue
                  : discount && discount > 0
                    ? formatNumber(plan?.price - discount)
                    : formatNumber(plan?.price)}
              </p>
            </div>
          </div>
          <div className='w-full max-w-[308px] mx-auto pt-6'>
            <Button
              className={cn(
                'flex w-full items-center justify-center max-w-full py-4',
                {
                  'bg-[#65A300]':
                    watch('installments') !== undefined && isDeclare,
                }
              )}
              isLoading={payment.isLoading}
              disabled={watch('installments') === undefined || !isDeclare}
            >
              Concluir compra
            </Button>
          </div>
          <div className='flex gap-2 mx-auto justify-center items-center'>
            <Icon.Security width={32} height={33} />
            <p className='text-sm font-semibold text-[#3A9020]'>
              Compra 100% Segura
            </p>
          </div>
          <div className='w-full flex gap-4 items-start pt-6'>
            <input
              type='checkbox'
              className='w-5 h-5'
              onChange={e => setIsDeclare(e.target.checked)}
            />
            <p className='w-full text-slate-500 text-xs font-medium'>
              Ao fazer seu pedido, você concorda com nossos{' '}
              <span
                onClick={() => setModalOpened('terms')}
                className='text-[#3F11F5] cursor-pointer'
              >
                Termos de uso
              </span>{' '}
              e{' '}
              <span
                onClick={() => setModalOpened('privacy')}
                className='text-[#3F11F5] cursor-pointer'
              >
                Política de privacidade
              </span>
              . Ao confirmar sua assinatura, você permite que a Clickmax cobre
              pagamentos futuros de acordo com seus termos. Você sempre pode
              cancelar sua assinatura.
            </p>
          </div>
          <div className='flex md:hidden gap-2 m-auto justify-center items-center'>
            <Icon.Security width={32} height={33} />
            <p className='text-sm font-semibold text-[#3A9020]'>
              Compra 100% Segura
            </p>
          </div>
        </div>
      </form>
      <AddCardModal />
      <DeleteCard />
      <SuccessPaymentModal />
      <PoliticalModals.ModalTermsOfAgreement
        open={termsOpen}
        handleClose={handleCloseModal}
      />
      <PoliticalModals.ModalPrivacy
        open={privacyOpen}
        handleClose={handleCloseModal}
      />
    </div>
  )
}
