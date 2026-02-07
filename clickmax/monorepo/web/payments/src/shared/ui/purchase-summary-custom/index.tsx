import type { GetOfferCheckout2xxOrderBumpsItem } from '@clickmax/payments-sdk'
import { useEffect, useMemo, useState } from 'react'
import { formatCurrency } from '@/shared/lib/currency-formatter'
import { useConfigs } from '@/shared/model/use-configs'
import { useOrderBump } from '@/shared/model/use-order-bump'
import * as Icon from '@/shared/ui/icons'

type PurchaseSummaryProps = {
  name: string
  showRate?: boolean
  rate: number
  showShipping?: boolean
  shipping: number
  showDiscount?: boolean
  discount: number
  value: number
  originalValue: number
  newValue?: number
  orderBump?: GetOfferCheckout2xxOrderBumpsItem[]
  selectedInstallment?: number
  gracePeriod?: number
}

export const PurchaseSummaryCustom = ({
  name,
  rate,
  shipping,
  discount,
  showDiscount,
  showRate,
  showShipping,
  value,
  newValue,
  originalValue,
  orderBump,
  selectedInstallment,
  gracePeriod,
}: PurchaseSummaryProps) => {
  const [open, setOpen] = useState(false)

  const { configs } = useConfigs()
  const { orderBumpIds } = useOrderBump()

  const orderBumpSelected = orderBump?.filter((order) => orderBumpIds.includes(order.id))

  const requiredOrderBumpIds = useMemo(() => {
    return configs.orderBump.required ?? []
  }, [configs.orderBump.required])

  const isOrderBumpRequired = (id: string) => requiredOrderBumpIds.includes(id)

  const selectedInstallmentValue = selectedInstallment || 0

  const totalOrderBumpValue = orderBumpSelected
    ?.filter((order) => !isOrderBumpRequired(order.id))
    .reduce((total, order) => {
      let price = 0
      price = order.newPrice ? order.newPrice : order.originalPrice
      return total + price
    }, 0)

  const totalOrderBumpValueWhitInterest = orderBumpSelected?.reduce((total, order) => {
    let price = 0
    if (selectedInstallment) {
      price = order.installments[selectedInstallment - 1]?.value! * selectedInstallment
    } else {
      price = order.newPrice ? order.newPrice : order.originalPrice
    }

    return total + price
  }, 0)

  const offerValue = value || originalValue

  const total = ((totalOrderBumpValue || 0) + (newValue || originalValue || 0)) / 100
  const totalWithInterest = ((totalOrderBumpValueWhitInterest || 0) + offerValue) / 100

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.parent.postMessage({ action: 'selectedInstallment', selectedInstallment }, '*')
    }
  }, [selectedInstallment])

  if (!configs.summary.showSummary) {
    return
  }

  if (configs.summary.summaryStyle === 'summary') {
    return (
      <div className="flex w-full flex-col">
        <button
          type="button"
          className="flex justify-between"
          onClick={() => {
            setOpen(!open)
          }}
        >
          <div className="flex items-center gap-6">
            <Icon.Cart
              style={{
                color: configs.general.typography.color,
              }}
            />
            <p
              className="font-inter text-[14px] text-gray-900 leading-[150%]"
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
              }}
            >
              {name}
            </p>
          </div>

          <div className="flex items-center gap-6">
            {selectedInstallmentValue && selectedInstallmentValue > 1 ? (
              <p
                className="font-inter text-[14px] text-gray-900 leading-[150%]"
                style={{
                  color: configs.general.typography.color,
                  fontFamily: configs.general.typography.fontFamily,
                }}
              >
                {selectedInstallmentValue}x de{' '}
                {formatCurrency(totalWithInterest / selectedInstallmentValue)}
              </p>
            ) : (
              <p
                className="font-inter text-[14px] text-gray-900 leading-[150%]"
                style={{
                  color: configs.general.typography.color,
                  fontFamily: configs.general.typography.fontFamily,
                }}
              >
                {formatCurrency(totalWithInterest)}
              </p>
            )}

            {open ? <Icon.ChevronDown className="rotate-180" /> : <Icon.ChevronDown />}
          </div>
        </button>

        {open && (
          <>
            <div
              className="my-6 h-[1px] w-full bg-gray-200"
              style={{
                backgroundColor: configs.general.inputs.typography.colorPlaceholder,
              }}
            />
            <div className="flex flex-col gap-4">
              {orderBumpSelected?.map((order) => (
                <div className="flex w-full justify-between" key={order.id}>
                  <p
                    className="font-inter font-medium text-gray-600 text-xs leading-[150%]"
                    style={{
                      color: configs.general.typography.color,
                      fontFamily: configs.general.typography.fontFamily,
                      fontWeight: configs.general.typography.fontWeight,
                      letterSpacing: configs.general.typography.letterSpacing,
                      fontSize: configs.general.typography.fontSize,
                    }}
                  >
                    {order.name}
                  </p>
                  {selectedInstallment ? (
                    <p
                      className="font-inter font-medium text-gray-900 text-xs leading-[150%]"
                      style={{
                        color: configs.general.typography.color,
                        fontFamily: configs.general.typography.fontFamily,
                        fontWeight: configs.general.typography.fontWeight,
                        letterSpacing: configs.general.typography.letterSpacing,
                        fontSize: configs.general.typography.fontSize,
                      }}
                    >
                      + {formatCurrency((order.newPrice || order.originalPrice) / 100)}
                    </p>
                  ) : (
                    <p
                      className="font-inter font-medium text-gray-900 text-xs leading-[150%]"
                      style={{
                        color: configs.general.typography.color,
                        fontFamily: configs.general.typography.fontFamily,
                        fontWeight: configs.general.typography.fontWeight,
                        letterSpacing: configs.general.typography.letterSpacing,
                        fontSize: configs.general.typography.fontSize,
                      }}
                    >
                      +{' '}
                      {formatCurrency(
                        order.newPrice ? order.newPrice / 100 : order.originalPrice / 100,
                      )}
                    </p>
                  )}
                </div>
              ))}

              {showRate && (
                <div className="flex w-full justify-between">
                  <p
                    className="font-inter font-medium text-gray-600 text-xs leading-[150%]"
                    style={{
                      color: configs.general.typography.color,
                      fontFamily: configs.general.typography.fontFamily,
                      fontWeight: configs.general.typography.fontWeight,
                      letterSpacing: configs.general.typography.letterSpacing,
                      fontSize: configs.general.typography.fontSize,
                    }}
                  >
                    Taxas
                  </p>
                  <p
                    className="font-inter font-medium text-gray-900 text-xs leading-[150%]"
                    style={{
                      color: configs.general.typography.color,
                      fontFamily: configs.general.typography.fontFamily,
                      fontWeight: configs.general.typography.fontWeight,
                      letterSpacing: configs.general.typography.letterSpacing,
                      fontSize: configs.general.typography.fontSize,
                    }}
                  >
                    + {formatCurrency(rate)}
                  </p>
                </div>
              )}

              {showShipping && (
                <div className="flex w-full justify-between">
                  <p
                    className="font-inter font-medium text-gray-600 text-xs leading-[150%]"
                    style={{
                      color: configs.general.typography.color,
                      fontFamily: configs.general.typography.fontFamily,
                      fontWeight: configs.general.typography.fontWeight,
                      letterSpacing: configs.general.typography.letterSpacing,
                      fontSize: configs.general.typography.fontSize,
                    }}
                  >
                    Frete
                  </p>
                  <p
                    className="font-inter font-medium text-gray-900 text-xs leading-[150%]"
                    style={{
                      color: configs.general.typography.color,
                      fontFamily: configs.general.typography.fontFamily,
                      fontWeight: configs.general.typography.fontWeight,
                      letterSpacing: configs.general.typography.letterSpacing,
                      fontSize: configs.general.typography.fontSize,
                    }}
                  >
                    {shipping === 0 ? 'Grátis' : formatCurrency(shipping)}
                  </p>
                </div>
              )}

              {showDiscount && discount > 0 && (
                <div className="flex w-full justify-between">
                  <p
                    className="font-inter font-medium text-gray-600 text-xs leading-[150%]"
                    style={{
                      color: configs.general.typography.color,
                      fontFamily: configs.general.typography.fontFamily,
                      fontWeight: configs.general.typography.fontWeight,
                      letterSpacing: configs.general.typography.letterSpacing,
                      fontSize: configs.general.typography.fontSize,
                    }}
                  >
                    Desconto
                  </p>
                  <p
                    className="font-inter font-medium text-red-800 text-xs leading-[150%]"
                    style={{
                      color: configs.general.typography.color,
                      fontFamily: configs.general.typography.fontFamily,
                      fontWeight: configs.general.typography.fontWeight,
                      letterSpacing: configs.general.typography.letterSpacing,
                      fontSize: configs.general.typography.fontSize,
                    }}
                  >
                    - {formatCurrency(discount / 100)}
                  </p>
                </div>
              )}
            </div>
            {orderBumpSelected && orderBumpSelected?.length > 0 && (
              <div
                className="my-6 h-[1.5px] w-full bg-gray-700"
                style={{
                  backgroundColor: configs.general.inputs.border.borderColor,
                }}
              />
            )}
            <div className="flex w-full justify-between">
              <p
                className="font-bold font-inter text-gray-600 text-xs leading-[150%]"
                style={{
                  color: configs.general.typography.color,
                  fontFamily: configs.general.typography.fontFamily,
                  letterSpacing: configs.general.typography.letterSpacing,
                  fontSize: configs.general.typography.fontSize,
                }}
              >
                Total a pagar à vista
              </p>
              <p
                className="font-bold font-inter text-[#16A34A] text-sm"
                style={{
                  color: configs.buttons.buttonStyle.default.backgroundColor,
                  fontFamily: configs.general.typography.fontFamily,
                  letterSpacing: configs.general.typography.letterSpacing,
                  fontSize: configs.general.typography.fontSize,
                }}
              >
                {formatCurrency(!!gracePeriod && gracePeriod > 0 ? 0 : total)}
              </p>
            </div>
          </>
        )}
      </div>
    )
  }

  return (
    <div className="flex w-full flex-col">
      <div className="flex flex-col items-start justify-start">
        <p className="mb-4 font-bold font-inter text-[#1F2123] text-xs uppercase leading-[150%]">
          Resumo da sua Compra
        </p>

        <div className="mb-4 h-[1px] w-full bg-[#E4E4E7]" />

        {!!gracePeriod && gracePeriod > 0 && (
          <div className="mb-4 flex w-full flex-col gap-2">
            <div className="flex w-full items-center justify-between">
              <p
                className="font-inter font-semibold text-[#18181BCC] text-sm leading-[100%]"
                style={{
                  color: configs.general.typography.color,
                  fontFamily: configs.general.typography.fontFamily,
                  letterSpacing: configs.general.typography.letterSpacing,
                  fontSize: configs.general.typography.fontSize,
                }}
              >
                {name}
              </p>
              <p className="font-inter font-semibold text-[#18181BCC] text-sm leading-[100%]">
                {formatCurrency(0)}
              </p>
            </div>

            <p className="font-inter font-normal text-[#18181B80] text-xs leading-[18px]">
              <span className="font-bold text-[#8b8b8d]">* Grátis por {gracePeriod} dias.</span>{' '}
              Após este período, o valor da sua assinatura será de{' '}
              {formatCurrency(offerValue / 100)}/mês.
            </p>
          </div>
        )}
      </div>

      {orderBumpSelected
        ?.slice()
        ?.sort((a, b) => {
          const aRequired = isOrderBumpRequired(a.id)
          const bRequired = isOrderBumpRequired(b.id)

          if (aRequired && !bRequired) return -1
          if (!aRequired && bRequired) return 1
          return 0
        })
        .map((order) => (
          <div className="flex w-full justify-between" key={order.id}>
            <p
              className="font-inter font-normal text-gray-600 text-xs leading-[150%]"
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
                letterSpacing: configs.general.typography.letterSpacing,
                fontSize: configs.general.typography.fontSize,
              }}
            >
              {order.name}
            </p>
            {selectedInstallment ? (
              <p
                className="font-inter font-normal text-gray-900 text-xs leading-[150%]"
                style={{
                  color: configs.general.typography.color,
                  fontFamily: configs.general.typography.fontFamily,
                  letterSpacing: configs.general.typography.letterSpacing,
                  fontSize: configs.general.typography.fontSize,
                }}
              >
                {isOrderBumpRequired(order.id)
                  ? 'Já incluso'
                  : `+ ${formatCurrency((order.newPrice || order.originalPrice) / 100)}`}
              </p>
            ) : (
              <p
                className="font-inter font-normal text-gray-900 text-xs leading-[150%]"
                style={{
                  color: configs.general.typography.color,
                  fontFamily: configs.general.typography.fontFamily,
                  letterSpacing: configs.general.typography.letterSpacing,
                  fontSize: configs.general.typography.fontSize,
                }}
              >
                {isOrderBumpRequired(order.id)
                  ? 'Já incluso'
                  : `+ ${formatCurrency(order.newPrice ? order.newPrice / 100 : order.originalPrice / 100)}`}
              </p>
            )}
          </div>
        ))}

      <div className="flex flex-col gap-4">
        {showRate && (
          <div className="flex w-full justify-between">
            <p
              className="font-inter font-medium text-gray-600 text-xs leading-[150%]"
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
                fontWeight: configs.general.typography.fontWeight,
                letterSpacing: configs.general.typography.letterSpacing,
                fontSize: configs.general.typography.fontSize,
              }}
            >
              Taxas
            </p>
            <p
              className="font-inter font-medium text-gray-900 text-xs leading-[150%]"
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
                fontWeight: configs.general.typography.fontWeight,
                letterSpacing: configs.general.typography.letterSpacing,
                fontSize: configs.general.typography.fontSize,
              }}
            >
              + {formatCurrency(rate)}
            </p>
          </div>
        )}

        {showShipping && (
          <div className="flex w-full justify-between">
            <p
              className="font-inter font-medium text-gray-600 text-xs leading-[150%]"
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
                fontWeight: configs.general.typography.fontWeight,
                letterSpacing: configs.general.typography.letterSpacing,
                fontSize: configs.general.typography.fontSize,
              }}
            >
              Frete
            </p>
            <p
              className="font-inter font-medium text-gray-900 text-xs leading-[150%]"
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
                fontWeight: configs.general.typography.fontWeight,
                letterSpacing: configs.general.typography.letterSpacing,
                fontSize: configs.general.typography.fontSize,
              }}
            >
              {shipping === 0 ? 'Grátis' : formatCurrency(shipping)}
            </p>
          </div>
        )}

        {showDiscount && discount > 0 && (
          <div className="flex w-full justify-between">
            <p
              className="font-inter font-medium text-gray-600 text-xs leading-[150%]"
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
                fontWeight: configs.general.typography.fontWeight,
                letterSpacing: configs.general.typography.letterSpacing,
                fontSize: configs.general.typography.fontSize,
              }}
            >
              Desconto
            </p>
            <p
              className="font-inter font-medium text-red-800 text-xs leading-[150%]"
              style={{
                color: configs.general.typography.color,
                fontFamily: configs.general.typography.fontFamily,
                fontWeight: configs.general.typography.fontWeight,
                letterSpacing: configs.general.typography.letterSpacing,
                fontSize: configs.general.typography.fontSize,
              }}
            >
              - {formatCurrency(discount / 100)}
            </p>
          </div>
        )}
      </div>

      <div
        className="my-4 h-[1px] w-full bg-gray-700"
        style={{
          backgroundColor: configs.general.inputs.typography.colorPlaceholder,
        }}
      />

      <div className="flex w-full justify-between">
        <p
          className="font-bold font-inter text-gray-600 text-xs leading-[150%]"
          style={{
            color: configs.general.typography.color,
            fontFamily: configs.general.typography.fontFamily,
            letterSpacing: configs.general.typography.letterSpacing,
            fontSize: configs.general.typography.fontSize,
          }}
        >
          Total a pagar à vista
        </p>
        <p
          className="font-bold font-inter text-[#16A34A] text-sm"
          style={{
            color: configs.buttons.buttonStyle.default.backgroundColor,
            fontFamily: configs.general.typography.fontFamily,
            letterSpacing: configs.general.typography.letterSpacing,
            fontSize: configs.general.typography.fontSize,
          }}
        >
          {formatCurrency(!!gracePeriod && gracePeriod > 0 ? 0 : total)}
        </p>
      </div>

      {selectedInstallmentValue && selectedInstallmentValue > 1 ? (
        <div className="flex w-full justify-between">
          <p
            className="font-inter font-medium text-gray-600 text-xs leading-[150%]"
            style={{
              color: configs.general.typography.color,
              fontFamily: configs.general.typography.fontFamily,
              fontWeight: configs.general.typography.fontWeight,
              letterSpacing: configs.general.typography.letterSpacing,
              fontSize: configs.general.typography.fontSize,
            }}
          >
            Total nessa cobrança
          </p>
          <p
            className="font-inter font-semibold text-[#111827] text-base leading-[130%]"
            style={{
              color: configs.general.typography.color,
              fontFamily: configs.general.typography.fontFamily,
              fontWeight: configs.general.typography.fontWeight,
              letterSpacing: configs.general.typography.letterSpacing,
              fontSize: configs.general.typography.fontSize,
            }}
          >
            {selectedInstallmentValue}x de{' '}
            {formatCurrency(totalWithInterest / selectedInstallmentValue)}
          </p>
        </div>
      ) : (
        ''
      )}
    </div>
  )
}
