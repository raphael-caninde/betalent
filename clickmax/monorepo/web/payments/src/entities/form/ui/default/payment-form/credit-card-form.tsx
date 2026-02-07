import type { GetOfferCheckout2xx, GetOfferCheckout2xxOneClickBuy } from '@clickmax/payments-sdk'
/* eslint-disable @typescript-eslint/no-misused-promises */
import { useEffect, useState } from 'react'
import type {
  FieldErrors,
  FieldValues,
  UseFormRegister,
  UseFormSetValue,
  UseFormWatch,
} from 'react-hook-form'
import { PaymentErrorsInfo } from '@/entities/form/lib/payment-errors'
import type { ErrorGenerateCheckout } from '@/entities/form/model/generate-checkout'
import { generateInstallments } from '@/entities/form/model/generate-installments'
import { cn } from '@/shared/lib/classnames'
import { useOneClickBuy } from '@/shared/model/use-oneclick-buy'
import { Button } from '@/shared/ui/button'
import * as Icon from '@/shared/ui/icons'
import Input from '@/shared/ui/input'
import MaskInput from '@/shared/ui/mask-input'
import { PurchaseSummary } from '@/shared/ui/purchase-summary'
import { SafeBuy } from '@/shared/ui/safe-buy'
import { Select } from '@/shared/ui/select'

type CreditCardFormProps = {
  offerCheckout: GetOfferCheckout2xx
  handleSubmit: () => Promise<void>
  responseErrorPayments?: ErrorGenerateCheckout
  oneClickBuy?: GetOfferCheckout2xxOneClickBuy
  register: UseFormRegister<FieldValues>
  errors: FieldErrors<FieldValues>
  watch: UseFormWatch<FieldValues>
  setValue: UseFormSetValue<FieldValues>
}

export const CreditCardForm = ({
  offerCheckout,
  errors,
  register,
  watch,
  setValue,
  handleSubmit,
  responseErrorPayments,
  oneClickBuy,
}: CreditCardFormProps) => {
  const [totalValue, setTotalValue] = useState(0)

  const { isOneClickBuyPayments, setIsOneClickBuyPayments } = useOneClickBuy()

  const installmentsValues = generateInstallments(offerCheckout?.methods.credit.installments)

  const selectedInstallment = watch('installment')

  const discount = offerCheckout?.newPrice
    ? offerCheckout?.originalPrice - offerCheckout?.newPrice
    : 0

  function isChangeOneClickBuy(field: string, valueChange: string) {
    if (watch(field) === undefined) {
      setValue(field, valueChange)
    }
  }

  useEffect(() => {
    if (oneClickBuy?.card?.lastDigits) {
      setValue('lastNumber', `Final - ${oneClickBuy.card?.lastDigits}`)
      isChangeOneClickBuy('documentNumber', oneClickBuy.document)
      isChangeOneClickBuy('email', oneClickBuy.email)
      isChangeOneClickBuy('name', oneClickBuy.name)
      isChangeOneClickBuy(
        'phoneNumber',
        `+${oneClickBuy.telephone.countryCode} ${oneClickBuy.telephone.areaCode ? `(${oneClickBuy.telephone.areaCode})` : ''} ${oneClickBuy.telephone.number}`,
      )
    }
    if (oneClickBuy?.address?.zipCode) {
      isChangeOneClickBuy('cep', oneClickBuy.address.zipCode.replace(/(\d{5})(\d{3})/, '$1-$2'))
      isChangeOneClickBuy('state', oneClickBuy?.address?.state || '')
      isChangeOneClickBuy('neighborhood', oneClickBuy?.address?.neighborhood || '')
      isChangeOneClickBuy('city', oneClickBuy?.address?.city || '')
      isChangeOneClickBuy('street', oneClickBuy?.address?.street || '')
      isChangeOneClickBuy('number', oneClickBuy?.address?.number || '')
      isChangeOneClickBuy('complement', oneClickBuy.address?.complement || '')
    }
  }, [oneClickBuy, setValue])

  useEffect(() => {
    if (selectedInstallment === '1' && offerCheckout?.methods.credit.installments) {
      const value = offerCheckout?.methods.credit.installments.find(
        (install) => install.installment === 1,
      )
      if (value) {
        setTotalValue(value?.value * value?.installment || 0)
      }
    } else {
      const value = offerCheckout?.methods.credit.installments.find(
        (install) => install.installment === Number.parseInt(selectedInstallment, 10),
      )
      if (value) {
        setTotalValue(value?.value * value?.installment || 0)
      }
    }
  }, [offerCheckout?.methods.credit.installments, selectedInstallment])

  useEffect(() => {
    if (offerCheckout.isRecurrent) {
      setValue('installment', '1')
      return
    }
    setValue('installment', String(offerCheckout.defaultInstallment) || '1')
  }, [])

  return isOneClickBuyPayments ? (
    <div className="flex flex-col gap-4">
      <div
        className="flex flex-col gap-2 rounded-lg border border-gray-300 p-[23px]"
        id="creditCardOneClickBuy"
      >
        {responseErrorPayments?.message ? (
          <div className="flex flex-row items-center gap-2 rounded-lg bg-red-100 p-3">
            <Icon.IconError />
            <p className="font-manrope font-medium text-[13px] text-black-base leading-[120%]">
              {PaymentErrorsInfo({
                error: responseErrorPayments.message,
                creditCard: true,
              })}
            </p>
          </div>
        ) : null}

        <div className="flex items-end justify-between gap-2">
          <Input
            placeholder="Número do Cartão"
            {...register('lastNumber')}
            disabled
            error={errors.lastNumber}
          />

          <button
            type="button"
            onClick={() => {
              setIsOneClickBuyPayments(false)
            }}
          >
            <Icon.PenEdit className="text-[#323232]" />
          </button>
        </div>

        <div className={cn('block', { hidden: offerCheckout.isRecurrent })}>
          <Select
            defaultSelected={String(offerCheckout.defaultInstallment) || '1'}
            label="Número de parcelas"
            placeholder="1x  de [Valor da parcela] + taxa"
            options={installmentsValues}
            onValueChange={(valueInstallment) => setValue('installment', valueInstallment)}
            error={errors.installment}
          />

          <p className="mt-[12px] font-inter font-medium text-[#989EA4] text-[10px]">
            * Pagamento parcelado com acréscimo de 2.93% a.m.
          </p>
        </div>
      </div>

      <PurchaseSummary
        className="rounded-t-2xl rounded-b-none p-0"
        rate={0}
        shipping={0}
        discount={discount}
        showDiscount
        productName={offerCheckout?.name || ''}
        value={
          offerCheckout.isRecurrent
            ? offerCheckout?.newPrice || offerCheckout.originalPrice
            : totalValue
        }
      />
      <div className="mb-6 flex w-full flex-col rounded-b-2xl bg-white">
        {!offerCheckout?.isPreview && (
          <Button type="button" onClick={handleSubmit}>
            Comprar
          </Button>
        )}
      </div>

      <SafeBuy />
    </div>
  ) : (
    <div className="flex flex-col gap-2" id="creditCard">
      {responseErrorPayments?.message ? (
        <div className="flex flex-row items-center gap-2 rounded-lg bg-red-100 p-3">
          <Icon.IconError />
          <p className="font-manrope font-medium text-[13px] text-black-base leading-[120%]">
            {PaymentErrorsInfo({
              error: responseErrorPayments.message,
              creditCard: true,
            })}
          </p>
        </div>
      ) : null}

      <MaskInput
        placeholder="Número do Cartão"
        mask="9999 9999 9999 9999"
        {...register('cardNumber')}
        onChange={(event) => {
          setValue('cardNumber', event.target.value.replace(/[_\s]/g, ''))
        }}
        value={watch('cardNumber') || ''}
        error={errors.cardNumber}
        inputMode="numeric"
        autoComplete="cc-number"
      />

      <div className="flex w-full gap-2">
        <div className="flex w-full flex-col gap-2">
          <Input placeholder="Nome do Titular" {...register('cardName')} error={errors.cardName} />

          <div className="flex w-full gap-2">
            <MaskInput
              placeholder="MM/AA"
              mask="99/99"
              {...register('validity')}
              error={errors.validity}
              inputMode="numeric"
              autoComplete="cc-exp"
            />
            <MaskInput
              placeholder="CVV"
              mask="999"
              {...register('cvv')}
              error={errors.cvv}
              inputMode="numeric"
              autoComplete="cc-csc"
            />
          </div>
        </div>
      </div>

      <div className={cn('block', { hidden: offerCheckout.isRecurrent })}>
        <Select
          defaultSelected={String(offerCheckout.defaultInstallment) || '1'}
          label="Número de parcelas"
          placeholder="1x  de [Valor da parcela] + taxa"
          options={installmentsValues}
          onValueChange={(valueInstallment) => setValue('installment', valueInstallment)}
          error={errors.installment}
        />

        <p className="mt-[12px] font-inter font-medium text-[#989EA4] text-[10px]">
          * Pagamento parcelado com acréscimo de 2.93% a.m.
        </p>
      </div>

      <PurchaseSummary
        className="mb-8 rounded-t-2xl rounded-b-none p-0"
        rate={0}
        shipping={0}
        discount={discount}
        showDiscount
        productName={offerCheckout?.name || ''}
        value={
          offerCheckout.isRecurrent
            ? offerCheckout?.newPrice || offerCheckout.originalPrice
            : totalValue
        }
        gracePeriod={offerCheckout?.methods?.recurrence?.gracePeriod}
      />
      <div className="mb-6 flex w-full flex-col rounded-b-2xl bg-white">
        {!offerCheckout?.isPreview && (
          <Button onClick={handleSubmit}>
            {!!offerCheckout?.methods?.recurrence?.gracePeriod &&
            offerCheckout?.methods?.recurrence?.gracePeriod > 0 ? (
              <div className="flex items-center justify-center gap-2">
                <span>Começar meu teste gratuito</span>
                <Icon.ArrowLeft className="rotate-180" />
              </div>
            ) : (
              'Comprar'
            )}
          </Button>
        )}
      </div>
      <SafeBuy />
    </div>
  )
}
