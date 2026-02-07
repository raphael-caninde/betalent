import { Button, Icons as IconsDS, Input, Label, Modal, Select } from '@clickmax/ui'
import NiceModal from '@ebay/nice-modal-react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import QRCode from 'react-qr-code'
import CreditCard from '@/components/atoms/credit-card'
import Icons from '@/components/atoms/icons'
import useCreditCardInfo from '@/hook/use-credit-card-info'
import { useSheet } from '@/hook/use-sheet'
import type { CreditCardData } from '@/repository/gateway-repository'
import { paymentsRepository } from '@/repository/payments-repository'
import ProfileSchema from '@/schemas/profile'
import {
  useGenerateCardHash,
  usePayDebtMutation,
  useTokenizeCardMutation,
} from '@/services/payments/use-payment-mutation'
import { useGetUserTransactionsDebtQuery } from '@/services/payments/use-payment-query'
import { useUserQuery } from '@/services/user/use-user-query'
import { cn } from '@/shared/lib/classnames'
import { calculeMonthInterest } from '@/utils/calcule-month-interest'
import { formatCardNumber } from '@/utils/format-card-number'
import { formatCurrency } from '@/utils/format-currency'
import { validateCreditCard } from '@/utils/validate-credit-card'

export const AddCardPaymentModal = NiceModal.create(() => {
  const { visible, close } = useSheet()

  const queryClient = useQueryClient()

  const handleClose = () => close()

  const { t: translations } = useTranslation()
  const t = translations('Profile.Drawers.AddCardPayment', {
    returnObjects: true,
  })

  const [selectedMethod, setSelectedMethod] = useState('creditCard')

  const { cardInfo, getCardInfo } = useCreditCardInfo()
  const [onFocusCVV, setOnFocusCVV] = useState(false)
  const [creditCardError, setCreditCardError] = useState<boolean>()
  const [selectedInstallments, setSelectedInstallments] = useState<{
    id: number
    value: number
  }>()

  const { data: user } = useUserQuery()
  const { data: getUserTransactionsDebtData } = useGetUserTransactionsDebtQuery()

  const {
    mutateAsync: payDebt,
    isPending: isPendingPayDebt,
    isError: isErrorPayDebt,
  } = usePayDebtMutation()
  const {
    mutateAsync: tokenizeCard,
    isPending: isPendingTokenizeCard,
    isError: isErrorTokenizeCard,
  } = useTokenizeCardMutation()
  const {
    mutateAsync: generateCardHashInternal,
    isPending: isPendingGenerateCardHashInternal,
    isError: isErrorHashInternal,
  } = useGenerateCardHash()

  interface FormData {
    validity: string
    cardName: string
    cpfCnpjHolder: string
    cardNumber: string
    cvv: string
  }

  const {
    handleSubmit,
    register,
    setValue,
    formState: { errors },
    watch,
  } = useForm<FormData>({
    resolver: zodResolver(ProfileSchema.payment),
    mode: 'all',
  })

  const documentCard = watch('cpfCnpjHolder')
  const isCNPJCreditCard = documentCard?.replace(/\D/g, '').length > 11

  const [qrCode, setQrCode] = useState('')
  const [qrCodeImage, setQrCodeImage] = useState('')

  const [boleto, setBoleto] = useState('')
  const [barCode, setBarCode] = useState('')
  const [isCopyBarCode, setIsCopyBarCode] = useState(false)

  const handleCopyBarCode = (text: string) => {
    void navigator.clipboard.writeText(text)
    setIsCopyBarCode(true)
  }

  const onSubmit = handleSubmit(async (payload: FormData) => {
    await generateCardHashInternal(
      {},
      {
        onSuccess: (data) => {
          const gateway = data?.find((dataGateway) => dataGateway.gateway === 'iopay')

          if (!gateway) return

          const cardNumber = payload.cardNumber.replace(/\s/g, '')
          const firstDigits = cardNumber.substring(0, 4)
          const expirationMonth = Number(payload.validity.split('/')[0])
          const expirationYear = 2000 + Number(payload.validity.split('/')[1])
          const name = `${user?.profile.firstName || ''} ${user?.profile.lastName || ''}`

          const combinedData: CreditCardData = {
            name: name,
            email: user?.profile.email || '',
            documentNumber: documentCard.replace(/\D/g, ''),
            cardName: payload.cardName,
            cardNumber,
            cvv: payload.cvv,
          }

          void tokenizeCard(
            {
              gateway: gateway.gateway,
              token: gateway.token,
              endpointUrl: gateway.endpointUrl,
              combinedData,
              firstDigits,
              expirationMonth,
              expirationYear,
            },
            {
              onSuccess: ({ card }) => {
                void payDebt(
                  {
                    cards: {
                      iopay: {
                        brand: card.brand,
                        cardId: card.cardId,
                        customerId: card.customerId,
                        expirationMonth: card.expirationMonth,
                        expirationYear: card.expirationYear,
                        firstDigits: card.firstDigits,
                        holderName: card.holderName,
                        lastDigits: card.lastDigits,
                      },
                    },
                    transactionsIds: getUserTransactionsDebtData?.transactionsIds || [],
                    installments: selectedInstallments?.id || 1,
                    type: 'credit',
                  },
                  {
                    onSuccess: () => {
                      close()
                    },
                  },
                )
              },
            },
          )
        },
      },
    )
  })

  const handleGenerateTicket = async () => {
    await payDebt(
      {
        transactionsIds: getUserTransactionsDebtData?.transactionsIds || [],
        type: 'boleto',
      },
      {
        onSuccess: (data) => {
          if (data.type === 'boleto') {
            setBarCode(data?.barcode)
            setBoleto(data?.boletoUrl)
          }
        },
      },
    )
  }

  const checkPaymentStatus = async (checkoutId: string) => {
    try {
      const response = await paymentsRepository.getCheckoutDetails(checkoutId)

      if (response.status === 'paid') {
        handleClose()
        void queryClient.invalidateQueries({
          queryKey: ['list-user-transactions'],
        })
      }
    } catch (error) {
      console.error('Erro ao validar o PIX:', error)
    }
  }

  const [checkoutId, setCheckoutId] = useState<string | null>(null)

  const handleGetQrCodeImage = async () => {
    await payDebt(
      {
        transactionsIds: getUserTransactionsDebtData?.transactionsIds || [],
        type: 'pix',
      },
      {
        onSuccess: (data) => {
          if (data.type === 'pix') {
            setQrCodeImage(data.qrcodeUrl)
            setQrCode(data.code)
            setCheckoutId(data.id)
          }
        },
      },
    )
  }

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  useEffect(() => {
    if (checkoutId) {
      intervalRef.current = setInterval(() => {
        void checkPaymentStatus(checkoutId)
      }, 20000)
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [checkoutId])

  const methods = {
    creditCard: (
      <>
        <div className="flex w-full flex-wrap gap-4">
          <div className="flex w-full flex-wrap gap-4">
            <Label className="font-manrope font-semibold text-sm" htmlFor="cardName">
              {t.name}
            </Label>
            <Input.Field
              error={'cardName' in errors}
              placeholder={t.name}
              {...register('cardName')}
            />
          </div>
          <div className="flex w-full flex-wrap gap-4">
            <Label className="font-manrope font-semibold text-sm" htmlFor="cpfCnpjHolder">
              {t.cpf}
            </Label>
            <Input.Pattern
              error={'cpfCnpjHolder' in errors}
              name="cpfCnpjHolder"
              format={isCNPJCreditCard ? '##.###.###/####-##' : '###.###.###-###'}
              placeholder="000.000.000-00"
              onChange={(event) => {
                setValue('cpfCnpjHolder', event.target.value)
              }}
            />
          </div>
          <div className="flex w-full max-w-[672.59px] flex-wrap gap-4">
            <Label className="font-manrope font-semibold text-sm" htmlFor="cardNumber">
              {t.numberCard}
            </Label>
            <div className="flex w-full">
              <Input.Pattern
                error={creditCardError}
                name="cardNumber"
                format={
                  formatCardNumber(cardInfo?.lenghts, cardInfo?.gaps) || '#### #### #### ####'
                }
                placeholder="0000 0000 0000 0000"
                onChange={(event) => {
                  setValue('cardNumber', event.target.value)
                  getCardInfo(event.target.value)
                  setCreditCardError(validateCreditCard(watch('cardNumber'), cardInfo?.lenghts))
                }}
              />
            </div>
          </div>
          <div className="flex justify-between gap-4">
            <div className="flex flex-wrap gap-4">
              <Label className="font-manrope font-semibold text-sm" htmlFor="validity">
                {t.validity}
              </Label>
              <Input.Pattern
                error={'validity' in errors}
                format="##/##"
                mask="_"
                placeholder="MM/AA"
                className="text-center"
                {...register('validity')}
              />
            </div>
            <div className="flex flex-wrap gap-4">
              <Label className="font-manrope font-semibold text-sm" htmlFor="cvv">
                {t.cvv}
              </Label>
              <Input.Pattern
                error={'cvv' in errors}
                onFocus={() => setOnFocusCVV(true)}
                format={'#'.repeat(cardInfo?.cvv ?? 3)}
                mask="_"
                placeholder={'0'.repeat(cardInfo?.cvv ?? 3)}
                {...register('cvv')}
                onBlur={() => setOnFocusCVV(false)}
              />
            </div>
          </div>
        </div>
        <CreditCard
          cardName={watch('cardName')}
          cardNumber={watch('cardNumber')}
          expiryDate={watch('validity')}
          cvv={watch('cvv')}
          info={cardInfo}
          rotateCard={onFocusCVV}
        />
        <div className="flex flex-col gap-4">
          <Label className="font-manrope font-semibold text-sm" htmlFor="validity">
            {t.amountPaid}
          </Label>
          <Select.Root
            onSelectedItemChange={({ selectedItem }) => {
              if (selectedItem) {
                setSelectedInstallments({
                  id: Number(selectedItem.id),
                  value: Number(selectedItem.value),
                })
              }
            }}
            items={Array.from({ length: 12 }, (_, i) => {
              const installment = i + 1
              return {
                id: installment,
                value: calculeMonthInterest(
                  getUserTransactionsDebtData?.totalDebt || 0,
                  installment,
                ).toString(),
              }
            })}
            selectedItem={{
              id: selectedInstallments?.id?.toString() ?? '',
              value: selectedInstallments?.value?.toString() ?? '',
            }}
          >
            <div className="relative">
              <Select.Button
                className="rounded-full border-gray-400 bg-white px-6 py-[10px]"
                placeholder={t.selectType}
              >
                {({ selectedItem }) => (
                  <>
                    <div className="flex w-full items-center gap-2 truncate">
                      <p className="cm-select-text-button">
                        {selectedItem?.id
                          ? `${selectedItem.id}${t.installmentOf} ${formatCurrency(
                              Number(selectedItem.value) / 100,
                            )}`
                          : t.selectType}
                      </p>
                    </div>
                  </>
                )}
              </Select.Button>
              <Select.List className="rounded-lg border-gray-400 border-t bg-white">
                {({ highlightedIndex, getItemProps, items }) =>
                  items.map((item, index) => {
                    const installment = index + 1
                    return (
                      <li
                        className="cm-select-item flex items-center justify-between truncate py-2 pr-4 pl-5"
                        value={item.value}
                        key={item.id}
                        data-state={highlightedIndex === index ? 'selected' : 'unselected'}
                        {...getItemProps({
                          item: {
                            id: item.id,
                            value: item.value,
                          },
                          index,
                        })}
                      >
                        <p className="font-semibold text-black-base text-lg">
                          {installment}x de {formatCurrency(Number(item.value) / 100)}
                        </p>
                        <p className="font-semibold text-gray-500 text-sm">
                          {formatCurrency((installment * Number(item.value)) / 100)}
                        </p>
                      </li>
                    )
                  })
                }
              </Select.List>
            </div>
          </Select.Root>
        </div>
        <hr className="my-4 w-full" />
        <div className="flex w-full items-center justify-end gap-4">
          <Button variant="outlined" className="min-w-[168px]" onClick={handleClose}>
            {t.cancel}
          </Button>
          <Button
            className="flex max-w-[168px] items-center justify-center"
            disabled={
              isPendingTokenizeCard || isPendingPayDebt || isPendingGenerateCardHashInternal
            }
            isLoading={
              isPendingTokenizeCard || isPendingPayDebt || isPendingGenerateCardHashInternal
            }
          >
            {t.paid}
          </Button>
        </div>
      </>
    ),
    pix: (
      <div className="flex w-full flex-col gap-4">
        {!qrCodeImage ? (
          <Button
            isLoading={isPendingPayDebt}
            className="w-full min-w-full"
            onClick={handleGetQrCodeImage}
          >
            {t.generateQrCode}
          </Button>
        ) : (
          <div>
            <div className="flex w-full items-center justify-center rounded-lg p-6">
              <QRCode
                size={228}
                style={{ height: 'auto', maxWidth: '100%', width: '100%' }}
                value={qrCode}
                viewBox={'0 0 228 228'}
              />
            </div>
            {isCopyBarCode ? (
              <Button disabled className="w-full min-w-full">
                {t.asCopyCode}
              </Button>
            ) : (
              <Button className="w-full min-w-full" onClick={() => handleCopyBarCode(qrCode)}>
                {t.copyCode}
              </Button>
            )}
          </div>
        )}
      </div>
    ),
    ticket: (
      <div className="flex w-full flex-col gap-6">
        {!barCode ? (
          <Button
            className="w-full min-w-full"
            isLoading={isPendingPayDebt}
            onClick={handleGenerateTicket}
          >
            {t.generateCode}
          </Button>
        ) : (
          <>
            <div className="flex w-full flex-wrap gap-4">
              <Label className="font-manrope font-semibold text-sm" htmlFor="cpfCnpjHolder">
                {t.payTicket}
              </Label>
              <div className="flex w-full items-center justify-center rounded-lg bg-[#F0F2F8] p-6">
                <p className="truncate">{barCode}</p>
              </div>
            </div>
            <div className="flex w-full justify-between gap-3">
              <a
                href={boleto}
                target="_blank"
                rel="noreferrer"
                className="cm-btn cm-btn-outlined cm-btn-small px-6 py-2"
              >
                <Icons.Download className="stroke-black-base" />
              </a>

              {isCopyBarCode ? (
                <Button disabled className="w-full min-w-[441px]">
                  {t.asCopyCode}
                </Button>
              ) : (
                <Button className="w-full min-w-[441px]" onClick={() => handleCopyBarCode(barCode)}>
                  {t.copyCode}
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    ),
  }

  return (
    <Modal.Root open={visible} onOpenChange={close}>
      <Modal.Portal>
        <Modal.Overlay />
        <Modal.Content className="flex w-full flex-col gap-9 sm:max-w-[862px]">
          <Icons.Close
            width={16}
            height={16}
            className="-top-10 absolute right-0 cursor-pointer stroke-white"
            onClick={handleClose}
          />
          {(isErrorPayDebt || isErrorTokenizeCard || isErrorHashInternal) && (
            <div className="flex w-full gap-5 p-6">
              <IconsDS.Alert className="h-8 w-8 fill-red-500" />
              <div className="flex w-full flex-col gap-2">
                <p className="font-extrabold text-base">{t.error}</p>
                <p className="text-gray-700 text-sm">{t.infoError}</p>
              </div>
            </div>
          )}
          <div className="relative flex w-full flex-row items-start justify-between gap-8">
            <Modal.Title>{t.title}</Modal.Title>
            <div className="flex max-h-[600px] w-full max-w-[525px] flex-col gap-8 overflow-auto">
              <div className="flex w-full max-w-[665px] items-start justify-between rounded-2xl border border-gray-400 p-6">
                <div className="flex flex-col gap-1">
                  <p className="font-medium text-black-base text-sm">{t.value}</p>
                  <p className="font-semibold text-2xl text-black-base">
                    {getUserTransactionsDebtData?.totalDebt &&
                      formatCurrency(getUserTransactionsDebtData?.totalDebt / 100)}
                  </p>
                </div>
              </div>
              <form onSubmit={onSubmit} className="flex flex-col gap-4">
                <div className="flex w-full flex-col gap-5">
                  <p>{t.selectPayment}</p>
                  <div className="flex w-full justify-between">
                    <button
                      type="button"
                      onClick={() => setSelectedMethod('creditCard')}
                      className={cn(
                        'flex w-full max-w-[167px] cursor-pointer flex-col gap-1 rounded-lg border border-gray-300 p-3',
                        selectedMethod === 'creditCard' && 'bg-[#F0F2F8]',
                      )}
                    >
                      <Icons.Credit />
                      <p className="font-medium text-gray-700 text-sm">{t.creditCard}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedMethod('pix')}
                      className={cn(
                        'flex w-full max-w-[167px] cursor-pointer flex-col gap-1 rounded-lg border border-gray-300 p-3',
                        selectedMethod === 'pix' && 'bg-[#F0F2F8]',
                      )}
                    >
                      <Icons.Pix />
                      <p className="font-medium text-gray-700 text-sm">{t.pix}</p>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedMethod('ticket')}
                      className={cn(
                        'flex w-full max-w-[167px] cursor-pointer flex-col gap-1 rounded-lg border border-gray-300 p-3',
                        selectedMethod === 'ticket' && 'bg-[#F0F2F8]',
                      )}
                    >
                      <Icons.Ticket />
                      <p className="font-medium text-gray-700 text-sm">{t.ticket}</p>
                    </button>
                  </div>
                </div>
                {methods[selectedMethod as keyof typeof methods]}
              </form>
            </div>
          </div>
        </Modal.Content>
      </Modal.Portal>
    </Modal.Root>
  )
})
