import type { GetOfferCheckout2xx, OfferCheckout2xx } from '@clickmax/payments-sdk'
import { zodResolver } from '@hookform/resolvers/zod'
import { forwardRef, useEffect, useImperativeHandle, useState } from 'react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { PaymentErrorsInfo } from '@/entities/form/lib/payment-errors'
import {
  CreditCardFormSchema,
  CreditCardOneClickBuyFormSchema,
} from '@/entities/form/model/forms-schemas'
import type { ErrorGenerateCheckout } from '@/entities/form/model/generate-checkout'
import { generateInstallments } from '@/entities/form/model/generate-installments'
import useCreditCardInfo from '@/entities/form/model/use-credit-card-info'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/shared/lib/currency-formatter'
import { useConfigs } from '@/shared/model/use-configs'
import { useOrderBump } from '@/shared/model/use-order-bump'
import { ButtonCustom } from '@/shared/ui/button-custom'
import CreditCard from '@/shared/ui/credit-card'
import * as Icon from '@/shared/ui/icons'
import InputCustom from '@/shared/ui/input-custom'
import MaskInputCustom from '@/shared/ui/mask-input-custom'
import { SelectCustom } from '@/shared/ui/select-custom'
import { OrderBumpCustom } from '../order-bump-custom'

export type PaymentForms = 'credit' | 'pix' | 'boleto'

type PaymentFormProps = {
  offerCheckout: GetOfferCheckout2xx
  responseCheckout?: OfferCheckout2xx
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

export const OneTimeOfferPaymentFormCustom = forwardRef(
  (
    {
      responseErrorPayments,
      affiliateHash,
      handleSubmit,
      offerCheckout,
      loading,
    }: PaymentFormProps,
    ref,
  ) => {
    const [showOneClickBuy, setShowOneClickBuy] = useState<boolean>(
      !!offerCheckout?.oneClickBuy?.card?.lastDigits,
    )
    const [showInstallments, setShowInstallments] = useState<boolean>(false)
    const [onFocusCVV, setOnFocusCVV] = useState(false)
    const [totalValue, setTotalValue] = useState(0)

    const { configs } = useConfigs()
    const { orderBumpIds } = useOrderBump()

    const { cardInfo, getCardInfo } = useCreditCardInfo()

    const installmentsValues = generateInstallments(offerCheckout?.methods.credit.installments)
    const oneClickBuy = offerCheckout?.oneClickBuy

    const {
      register,
      setValue,
      formState: { errors, isValid },
      watch,
      trigger,
      getValues,
      setFocus,
    } = useForm({
      resolver: zodResolver(getSchemaForPaymentType('credit', showOneClickBuy)),
      mode: 'all',
    })

    const selectedInstallment = watch('installment')
    const lastNumber = watch('lastNumber')

    const orderBumpSelected = offerCheckout.orderBumps?.filter((order) =>
      orderBumpIds.includes(order.id),
    )

    const totalOrderBumpValue = orderBumpSelected?.reduce((total, order) => {
      let price = 0
      if (selectedInstallment) {
        price = order.installments[selectedInstallment - 1]?.value! * selectedInstallment
      } else {
        price = order.newPrice ? order.newPrice : order.originalPrice
      }

      return total + price
    }, 0)

    const value = offerCheckout.isRecurrent ? offerCheckout.originalPrice : totalValue
    const total = ((totalOrderBumpValue || 0) + value) / 100

    const handleEditCreditCard = () => {
      if (showOneClickBuy) {
        setShowOneClickBuy((prev) => !prev)
        setValue('lastNumber', '')
      } else {
        setShowOneClickBuy((prev) => !prev)
        setValue('lastNumber', `${oneClickBuy?.card?.lastDigits}`)
      }
    }

    const handleEditInstallments = () => {
      setShowInstallments((prev) => !prev)
    }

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
      if (oneClickBuy?.card?.lastDigits) {
        setValue('lastNumber', `${oneClickBuy.card?.lastDigits}`)
      }
    }, [oneClickBuy, setValue])

    useEffect(() => {
      setValue('paymentType', 'credit')
    }, [setValue])

    useEffect(() => {
      if (selectedInstallment === '1' && offerCheckout?.methods.credit.installments) {
        const installment = offerCheckout?.methods.credit.installments.find(
          (install) => install.installment === 1,
        )
        if (installment) {
          setTotalValue(installment?.value * installment?.installment || 0)
        }
      } else {
        const installment = offerCheckout?.methods.credit.installments.find(
          (install) => install.installment === Number.parseInt(selectedInstallment, 10),
        )
        if (installment) {
          setTotalValue(installment?.value * installment?.installment || 0)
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

    return (
      <div className="= flex w-full flex-col gap-6 p-4 sm:p-6">
        <OrderBumpCustom
          offerCheckout={offerCheckout}
          selectedInstallment={Number(selectedInstallment)}
        />

        <div className="flex flex-col gap-4">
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

          {!showOneClickBuy && (
            <div className="flex flex-col gap-6" id="creditCard">
              <div className="flex items-center gap-8">
                <Icon.Visa />
                <Icon.MasterCard />
                <Icon.DinersClub />
                <Icon.Elo />
                <Icon.HiperCard />
              </div>

              <InputCustom
                label="Nome do titular"
                placeholder="Nome do titular"
                {...register('cardName')}
                error={errors.cardName}
              />

              <div className="flex w-full gap-6">
                <div className="flex w-full flex-col gap-6">
                  <MaskInputCustom
                    label="Número do cartão"
                    placeholder="0000 0000 0000 0000"
                    mask="9999 9999 9999 9999"
                    {...register('cardNumber')}
                    onChange={(event) => {
                      setValue('cardNumber', event.target.value.replace(/[_\s]/g, ''))
                      void getCardInfo(event.target.value)
                    }}
                    error={errors.cardNumber}
                    inputMode="numeric"
                    autoComplete="cc-number"
                  />

                  <div className="flex w-full gap-6">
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
                      onFocus={() => setOnFocusCVV(true)}
                      onBlur={() => setOnFocusCVV(false)}
                      error={errors.cvv}
                      inputMode="numeric"
                      autoComplete="cc-csc"
                    />
                  </div>
                </div>

                <div className="hidden w-full sm:block">
                  <CreditCard
                    cardName={watch('cardName')}
                    cardNumber={watch('cardNumber')}
                    expiryDate={watch('validity')}
                    cvv={watch('cvv')}
                    info={cardInfo}
                    rotateCard={onFocusCVV}
                  />
                </div>
              </div>
            </div>
          )}

          <div
            className={cn('block', {
              hidden: offerCheckout.isRecurrent || !showInstallments,
            })}
          >
            <SelectCustom
              label="Número de parcelas"
              placeholder="1x  de [Valor da parcela] + taxa"
              options={installmentsValues}
              onValueChange={(valueInstallment) => setValue('installment', valueInstallment)}
              error={errors.installment}
              defaultSelected={String(offerCheckout.defaultInstallment) || '1'}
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

          <div className="mb-6 flex w-full flex-col gap-4 rounded-b-2xl">
            {!offerCheckout?.isPreview && (
              <ButtonCustom type="button" onClick={() => void handleSubmit()} loading={loading}>
                {configs.buttons.text.step3 || 'Comprar'}
              </ButtonCustom>
            )}

            <div className="flex w-full justify-center gap-4">
              {offerCheckout.isRecurrent ? (
                <>
                  <button
                    type="button"
                    className="flex gap-2"
                    onClick={handleEditCreditCard}
                    style={{ color: configs.general.typography.color }}
                  >
                    Comprar usando {lastNumber || 'cartão'}
                    <Icon.PenEdit
                      style={{
                        color: configs.buttons.buttonStyle.default.backgroundColor,
                      }}
                    />
                  </button>
                  <p
                    className="flex gap-2 border-l border-l-black-base pl-4"
                    style={{ color: configs.general.typography.color }}
                  >
                    Total de {total ? formatCurrency(total) : 'R$'}
                  </p>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="flex gap-2"
                    onClick={handleEditCreditCard}
                    style={{ color: configs.general.typography.color }}
                  >
                    Final-{lastNumber || 'XXXX'}
                    <Icon.PenEdit
                      style={{
                        color: configs.buttons.buttonStyle.default.backgroundColor,
                      }}
                    />
                  </button>
                  <p
                    className="flex gap-2 border-l border-l-black-base pl-4"
                    style={{ color: configs.general.typography.color }}
                  >
                    Total de {total ? formatCurrency(total) : 'R$'}
                  </p>
                  <button
                    type="button"
                    className="flex gap-2 border-l border-l-black-base pl-4"
                    onClick={handleEditInstallments}
                    style={{ color: configs.general.typography.color }}
                  >
                    Em {selectedInstallment || 1}x
                    <Icon.PenEdit
                      style={{
                        color: configs.buttons.buttonStyle.default.backgroundColor,
                      }}
                    />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>

        {affiliateHash && (
          <p className="font-manrope text-base text-gray-700">Afiliado:{affiliateHash}</p>
        )}
      </div>
    )
  },
)

OneTimeOfferPaymentFormCustom.displayName = 'OneTimeOfferPaymentFormCustom'
