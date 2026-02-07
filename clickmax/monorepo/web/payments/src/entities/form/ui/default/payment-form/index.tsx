import type { GetOfferCheckout2xx, OfferCheckout2xxAnyOf } from '@clickmax/payments-sdk'
import { zodResolver } from '@hookform/resolvers/zod'
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import {
  CreditCardFormSchema,
  CreditCardOneClickBuyFormSchema,
} from '@/entities/form/model/forms-schemas'
import type { ErrorGenerateCheckout } from '@/entities/form/model/generate-checkout'
import { cn } from '@/shared/lib/classnames'
import { useOneClickBuy } from '@/shared/model/use-oneclick-buy'
import * as Icon from '@/shared/ui/icons'
import { Subtitle } from '@/shared/ui/subtitle'
import { CreditCardForm } from './credit-card-form'
import { PixInfo } from './pix'
import { TicketInfo } from './ticket'

export type PaymentForms = 'credit' | 'pix' | 'boleto'

type PaymentsListType = Array<{
  label: string
  labelMobile?: string
  type: PaymentForms
  icon: JSX.Element
}>

type PaymentCardSelectorProps = {
  payment?: PaymentForms
  setPayment: (payment: PaymentForms) => void
  showPix?: boolean
  showBoleto?: boolean
  showCredit?: boolean
}

const PaymentCardSelector = ({
  payment,
  setPayment,
  showBoleto,
  showCredit,
  showPix,
}: PaymentCardSelectorProps) => {
  const paymentsTypes: PaymentsListType = [
    {
      icon: <Icon.CreditCard />,
      label: 'Cartão de crédito',
      labelMobile: 'Crédito',
      type: 'credit',
    },
    { icon: <Icon.Pix />, label: 'Pix', type: 'pix' },
    { icon: <Icon.Ticket />, label: 'Boleto', type: 'boleto' },
  ]

  const isOneActiveMethodsCount = [showCredit, showPix, showBoleto].filter(Boolean).length === 1

  const filteredPaymentsTypes = paymentsTypes.filter(({ type }) => {
    switch (type) {
      case 'credit':
        return showCredit
      case 'pix':
        return showPix
      case 'boleto':
        return showBoleto
      default:
        return false
    }
  })

  return (
    <div className="flex w-full gap-1 rounded-lg border border-[#e4e4e7cc] p-1">
      {filteredPaymentsTypes.map(({ icon, label, type, labelMobile }) => (
        <button
          type="button"
          onClick={() => {
            setPayment(type)
          }}
          className={cn(
            'flex w-full items-center justify-center gap-2 rounded-md border border-[#E4E4E7] bg-white px-4 py-2 text-[#71717A] capitalize shadow-sm',
            {
              'bg-[#18181B] text-white': payment === type,
            },
            { 'cursor-default': isOneActiveMethodsCount },
          )}
          key={type}
        >
          {icon}
          <p className="hidden font-inter font-normal text-sm leading-[18px] md:block">{label}</p>
          <p className="block font-inter font-normal text-sm leading-[18px] md:hidden">
            {labelMobile || label}
          </p>
        </button>
      ))}
    </div>
  )
}

type PaymentFormProps = {
  offerCheckout: GetOfferCheckout2xx
  responseCheckout?: OfferCheckout2xxAnyOf
  responseErrorPayments?: ErrorGenerateCheckout
  affiliateHash?: string
  isLoading?: boolean
  handleSubmit: () => Promise<void>
}

const getSchemaForPaymentType = (paymentType: string, showOneClickBuy: boolean) => {
  if (paymentType === 'credit') {
    return showOneClickBuy ? CreditCardOneClickBuyFormSchema : CreditCardFormSchema
  }
  return z.object({ paymentType: z.string() })
}

export const PaymentForm = forwardRef(
  (
    {
      responseCheckout,
      responseErrorPayments,
      affiliateHash,
      isLoading,
      offerCheckout,
      handleSubmit,
    }: PaymentFormProps,
    ref,
  ) => {
    const [payment, setPayment] = useState<PaymentForms | undefined>()

    const { isOneClickBuyPayments } = useOneClickBuy()

    const credit = {
      active: offerCheckout?.methods.credit.active,
    }

    const pix = offerCheckout?.methods.pix.active
    const boleto = offerCheckout?.methods.boleto.active

    const {
      register,
      setValue,
      formState: { errors, isValid },
      watch,
      trigger,
      getValues,
      setFocus,
    } = useForm({
      resolver: payment
        ? zodResolver(getSchemaForPaymentType(payment, isOneClickBuyPayments))
        : undefined,
      mode: 'all',
    })

    useImperativeHandle(ref, () => ({
      formState: {
        isValid,
        errors,
      },
      trigger,
      getValues,
      setFocus,
    }))

    useEffect(() => {
      if (isOneClickBuyPayments === false) {
        setValue('lastNumber', '')
      }
    }, [isOneClickBuyPayments])

    useEffect(() => {
      if (credit.active) {
        setValue('paymentType', 'credit')
        return setPayment('credit')
      }
      if (pix) {
        setValue('paymentType', 'pix')
        return setPayment('pix')
      }
      if (boleto) {
        setValue('paymentType', 'boleto')
        return setPayment('boleto')
      }
    }, [])

    useEffect(() => {
      setValue('paymentType', payment)
    }, [payment, setValue])

    return (
      <div className="flex w-full flex-col gap-2">
        <Subtitle>Pagamento</Subtitle>

        <PaymentCardSelector
          payment={payment}
          setPayment={setPayment}
          showCredit={offerCheckout?.methods.credit.active}
          showPix={pix}
          showBoleto={boleto}
        />

        {payment === 'credit' ? (
          <CreditCardForm
            offerCheckout={offerCheckout}
            handleSubmit={handleSubmit}
            responseErrorPayments={responseErrorPayments}
            oneClickBuy={offerCheckout?.oneClickBuy}
            errors={errors}
            register={register}
            setValue={setValue}
            watch={watch}
          />
        ) : null}
        {payment === 'pix' ? (
          <PixInfo
            offerCheckout={offerCheckout}
            responseCheckout={responseCheckout}
            responseErrorPayments={responseErrorPayments}
            isLoading={isLoading}
            handleSubmit={handleSubmit}
          />
        ) : null}
        {payment === 'boleto' ? (
          <TicketInfo
            handleSubmit={handleSubmit}
            offerCheckout={offerCheckout}
            responseErrorPayments={responseErrorPayments}
          />
        ) : null}

        {affiliateHash && (
          <p className="font-manrope text-base text-gray-700">Afiliado:{affiliateHash}</p>
        )}
      </div>
    )
  },
)

PaymentForm.displayName = 'PaymentForm'
