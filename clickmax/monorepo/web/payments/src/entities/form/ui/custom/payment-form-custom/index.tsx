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
import { useConfigs } from '@/shared/model/use-configs'
import { useOneClickBuy } from '@/shared/model/use-oneclick-buy'
import * as Icon from '@/shared/ui/icons'
import { SubtitleCustom } from '@/shared/ui/subtitle-custom'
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
  const { configs } = useConfigs()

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

  function backgroundPaymentType(_isSelected: boolean) {
    /*     const activeBackground =
      configs.general.inputs.color.backgroundActiveColor ===
      configs.general.inputs.color.backgroundColor
        ? darkenHexColor(configs.general.inputs.color.backgroundActiveColor, 10)
        : configs.general.inputs.color.backgroundActiveColor
 */

    if (_isSelected) {
      return configs.buttons.buttonStyle.default.backgroundColor
    }

    return 'transparent'
  }

  return (
    <div
      className="flex w-min gap-1 rounded-lg border p-1"
      style={{ background: configs.general.inputs.color.backgroundColor }}
    >
      {filteredPaymentsTypes.map(({ icon, label, type, labelMobile }) => (
        <button
          type="button"
          onClick={() => {
            setPayment(type)
          }}
          className={cn(
            'flex w-max items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 capitalize',
            {
              'bg-gray-100': payment === type,
            },
            { 'cursor-default': isOneActiveMethodsCount },
          )}
          style={{
            color:
              payment === type
                ? configs.buttons.buttonStyle.default.textColor
                : configs.general.inputs.typography.fontColor,
            borderColor: configs.general.inputs.border.borderColor,
            background: backgroundPaymentType(payment === type),
            border: payment === type ? 'none' : '',
          }}
          key={type}
        >
          {icon}
          <p
            className="hidden font-manrope font-medium text-xs leading-[14px] md:block"
            style={{
              color:
                payment === type
                  ? configs.buttons.buttonStyle.default.textColor
                  : configs.general.inputs.typography.fontColor,
            }}
          >
            {label}
          </p>
          <p
            className="block font-manrope font-medium text-xs leading-[14px] md:hidden"
            style={{
              color:
                payment === type
                  ? configs.buttons.buttonStyle.default.textColor
                  : configs.general.inputs.typography.fontColor,
            }}
          >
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
  handleSubmit: () => Promise<void>
  loading?: boolean
}

const getSchemaForPaymentType = (paymentType: string, showOneClickBuy: boolean) => {
  if (paymentType === 'credit') {
    return showOneClickBuy ? CreditCardOneClickBuyFormSchema : CreditCardFormSchema
  }
  return z.object({ paymentType: z.string() })
}

export const PaymentFormCustom = forwardRef(
  (
    {
      responseCheckout,
      responseErrorPayments,
      affiliateHash,
      handleSubmit,
      offerCheckout,
      loading,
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
      <div className="flex w-full flex-col gap-4">
        <SubtitleCustom>Pagamento</SubtitleCustom>
        <div className="flex w-full flex-col gap-4">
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
              loading={loading}
            />
          ) : null}
          {payment === 'pix' ? (
            <PixInfo
              offerCheckout={offerCheckout}
              responseCheckout={responseCheckout}
              responseErrorPayments={responseErrorPayments}
              handleSubmit={handleSubmit}
              isLoading={loading}
            />
          ) : null}
          {payment === 'boleto' ? (
            <TicketInfo
              handleSubmit={handleSubmit}
              offerCheckout={offerCheckout}
              responseErrorPayments={responseErrorPayments}
              loading={loading}
            />
          ) : null}

          {affiliateHash && (
            <p className="font-manrope text-base text-gray-700">Afiliado:{affiliateHash}</p>
          )}
        </div>
      </div>
    )
  },
)

PaymentFormCustom.displayName = 'PaymentFormCustom'
