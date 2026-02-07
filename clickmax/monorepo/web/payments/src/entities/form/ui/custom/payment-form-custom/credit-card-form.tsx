import type { GetOfferCheckout2xx, GetOfferCheckout2xxOneClickBuy } from '@clickmax/payments-sdk'
/* eslint-disable @typescript-eslint/no-misused-promises */
import { useEffect, useMemo, useState } from 'react'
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
import { useConfigs } from '@/shared/model/use-configs'
import { useOneClickBuy } from '@/shared/model/use-oneclick-buy'
import { useOrderBump } from '@/shared/model/use-order-bump'
import { ButtonCustom } from '@/shared/ui/button-custom'
import { H3Custom } from '@/shared/ui/h3-custom'
import * as Icon from '@/shared/ui/icons'
import InputCustom from '@/shared/ui/input-custom'
import MaskInputCustom from '@/shared/ui/mask-input-custom'
import { PurchaseSummaryCustom } from '@/shared/ui/purchase-summary-custom'
import { SelectCustom } from '@/shared/ui/select-custom'
import { OrderBumpCustom } from '../order-bump-custom'

type CreditCardFormProps = {
  offerCheckout: GetOfferCheckout2xx
  handleSubmit: () => Promise<void>
  responseErrorPayments?: ErrorGenerateCheckout
  oneClickBuy?: GetOfferCheckout2xxOneClickBuy
  register: UseFormRegister<FieldValues>
  errors: FieldErrors<FieldValues>
  watch: UseFormWatch<FieldValues>
  setValue: UseFormSetValue<FieldValues>
  loading?: boolean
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
  loading,
}: CreditCardFormProps) => {
  const [totalValue, setTotalValue] = useState(0)

  const { isOneClickBuyPayments, setIsOneClickBuyPayments } = useOneClickBuy()

  const { configs } = useConfigs()
  const { orderBumpIds } = useOrderBump()

  const requiredOrderBumpIds = useMemo(() => {
    return configs.orderBump.required ?? []
  }, [configs.orderBump.required])

  const isOrderBumpRequired = (id: string) => requiredOrderBumpIds.includes(id)

  const orderBumpSelected = offerCheckout?.orderBumps?.filter((order) =>
    orderBumpIds.includes(order.id),
  )

  const installmentsValues = generateInstallments(
    offerCheckout?.methods.credit.installments,
    orderBumpSelected.filter((order) => !isOrderBumpRequired(order.id)),
  )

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
      isChangeOneClickBuy('state', oneClickBuy?.address?.state || '')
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
        className="flex flex-col gap-6 rounded-lg border border-gray-300 p-[23px]"
        id="creditCardOneClickBuy"
        style={{
          borderColor: configs.general.inputs.border.borderColor,
        }}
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
          <InputCustom
            label="Número do cartão"
            placeholder="Número do cartão"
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
            <Icon.PenEdit
              className="text-[#323232]"
              style={{
                color: configs.general.typography.color,
              }}
            />
          </button>
        </div>

        <div className={cn('block', { hidden: offerCheckout.isRecurrent })}>
          <SelectCustom
            defaultSelected={String(offerCheckout.defaultInstallment) || '1'}
            label="Número de parcelas"
            placeholder="1x  de [Valor da parcela] + taxa"
            options={installmentsValues}
            onValueChange={(valueInstallment) => setValue('installment', valueInstallment)}
            error={errors.installment}
          />

          <p
            className="mt-[12px]"
            style={{
              color: configs.general.inputs.typography.colorPlaceholder,
              fontFamily: configs.general.typography.fontFamily,
              fontSize: configs.general.typography.fontSize,
              letterSpacing: configs.general.typography.letterSpacing,
              lineHeight: configs.general.typography.lineHeight,
            }}
          >
            * Pagamento parcelado com acréscimo de 2.93% a.m.
          </p>
        </div>
      </div>

      <OrderBumpCustom offerCheckout={offerCheckout} />

      <PurchaseSummaryCustom
        name={offerCheckout?.name || ''}
        rate={0}
        shipping={0}
        discount={discount}
        showDiscount
        newValue={offerCheckout?.newPrice}
        originalValue={offerCheckout.originalPrice}
        value={
          offerCheckout.isRecurrent
            ? offerCheckout?.newPrice || offerCheckout.originalPrice
            : totalValue
        }
        orderBump={offerCheckout?.orderBumps}
        selectedInstallment={offerCheckout.isRecurrent ? 0 : selectedInstallment}
        gracePeriod={offerCheckout?.methods.recurrence?.gracePeriod}
      />
      <div className="mb-6 flex w-full flex-col rounded-b-2xl">
        {!offerCheckout?.isPreview && (
          <ButtonCustom type="button" onClick={handleSubmit} loading={loading}>
            {configs.buttons.text.step3 || 'Comprar'}
          </ButtonCustom>
        )}
      </div>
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

      <H3Custom>Dados do Cartão</H3Custom>

      <InputCustom
        label="Nome do titular"
        placeholder="Nome do titular"
        {...register('cardName')}
        error={errors.cardName}
      />

      <div className="flex w-full gap-4">
        <div className="flex w-full flex-col gap-2">
          <MaskInputCustom
            label="Número do cartão"
            placeholder="0000 0000 0000 0000"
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
            <MaskInputCustom
              label="Validade"
              placeholder="MM/AA"
              mask="99/99"
              {...register('validity')}
              error={errors.validity}
              inputMode="numeric"
              autoComplete="cc-exp"
            />
            <MaskInputCustom
              label="CVV"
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
        <SelectCustom
          label="Número de parcelas"
          placeholder="1x  de [Valor da parcela] + taxa"
          options={installmentsValues}
          onValueChange={(valueInstallment) => setValue('installment', valueInstallment)}
          defaultSelected={String(offerCheckout.defaultInstallment) || '1'}
          error={errors.installment}
        />
        <p
          className="mt-[12px]"
          style={{
            color: configs.general.inputs.typography.colorPlaceholder,
            fontFamily: configs.general.typography.fontFamily,
            fontSize: configs.general.typography.fontSize,
            letterSpacing: configs.general.typography.letterSpacing,
            lineHeight: configs.general.typography.lineHeight,
          }}
        >
          * Pagamento parcelado com acréscimo de 2.93% a.m.
        </p>
      </div>

      <OrderBumpCustom
        offerCheckout={offerCheckout}
        selectedInstallment={Number(selectedInstallment)}
      />

      <PurchaseSummaryCustom
        name={offerCheckout?.name || ''}
        rate={0}
        shipping={0}
        discount={discount}
        showDiscount
        newValue={offerCheckout?.newPrice}
        originalValue={offerCheckout.originalPrice}
        value={
          offerCheckout.isRecurrent
            ? offerCheckout?.newPrice || offerCheckout.originalPrice
            : totalValue
        }
        orderBump={offerCheckout?.orderBumps}
        selectedInstallment={offerCheckout.isRecurrent ? 0 : selectedInstallment}
        gracePeriod={offerCheckout?.methods.recurrence?.gracePeriod}
      />
      <div className="mb-6 flex w-full flex-col">
        {!offerCheckout?.isPreview && (
          <ButtonCustom onClick={handleSubmit} loading={loading}>
            {!!offerCheckout?.methods.recurrence?.gracePeriod &&
            offerCheckout?.methods.recurrence?.gracePeriod > 0 ? (
              <div className="flex w-full items-center justify-center gap-2">
                <span>Começar meu teste gratuito</span>
                <Icon.ArrowLeft className="rotate-180" />
              </div>
            ) : (
              <p>{configs.buttons.text.step3 || 'Comprar'}</p>
            )}
          </ButtonCustom>
        )}
      </div>
    </div>
  )
}
