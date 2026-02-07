import type { GetOfferCheckout2xx } from '@clickmax/payments-sdk'
import * as Avatar from '@radix-ui/react-avatar'
import type { ButtonHTMLAttributes } from 'react'
import { useEffect, useMemo, useState } from 'react'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/shared/lib/currency-formatter'
import { adjustBrightness } from '@/shared/lib/style-formatter'
import { useConfigs } from '@/shared/model/use-configs'
import { useOrderBump } from '@/shared/model/use-order-bump'
import { Checkbox } from '@/shared/ui/checkbox'
import * as Icon from '@/shared/ui/icons'

type ButtonModernRemoveProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  id: string
}

const ButtonModernRemove = ({ onClick, id, ...props }: ButtonModernRemoveProps) => {
  const [hover, setHover] = useState(false)

  return (
    <button
      type="button"
      className="flex h-min w-full max-w-[133px] items-center gap-3 border border-[#BE8B06] px-3 py-2 font-semibold text-sm text-yellow-900 leading-[120%] transition-all duration-300 ease-out"
      onClick={onClick}
      {...props}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {hover ? (
        <>
          <Icon.Delete />
          Remover
        </>
      ) : (
        <>
          <Icon.Done />
          Adicionado
        </>
      )}
    </button>
  )
}

type OrderBumpCustomProps = {
  offerCheckout: GetOfferCheckout2xx
  selectedInstallment?: number
}

export const OrderBumpCustom = ({ offerCheckout, selectedInstallment }: OrderBumpCustomProps) => {
  const { configs } = useConfigs()
  const { orderBumpIds, setOrderBumpIds } = useOrderBump()

  const requiredOrderBumpIds = useMemo(() => {
    return configs.orderBump.required ?? []
  }, [configs.orderBump.required])

  const isOrderBumpRequired = (id: string) => requiredOrderBumpIds.includes(id)

  const handleSelectOrderBump = (id: string) => {
    setOrderBumpIds((prev) => {
      if (!prev.includes(id)) {
        return [...prev, id]
      }
      return prev
    })
    if (typeof window !== 'undefined') {
      window.parent.postMessage({ action: 'selectOrderBump', id }, '*')
    }
  }

  const handleRemoveOrderBump = (id: string) => {
    if (isOrderBumpRequired(id)) return

    setOrderBumpIds((prev) => prev.filter((item) => item !== id))

    if (typeof window !== 'undefined') {
      window.parent.postMessage({ action: 'unselectOrderBump', id }, '*')
    }
  }

  useEffect(() => {
    if (requiredOrderBumpIds.length > 0) {
      setOrderBumpIds((prev) => {
        const uniqueIds = [...new Set([...prev, ...requiredOrderBumpIds])]
        return uniqueIds
      })
    }
  }, [requiredOrderBumpIds])

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.data.action === 'checkmarkSelectOrderBump') {
        handleSelectOrderBump(event.data.id)
      }
      if (event.data.action === 'checkmarkUnselectOrderBump') {
        handleRemoveOrderBump(event.data.id)
      }
    }

    window.addEventListener('message', handleMessage)
    return () => window.removeEventListener('message', handleMessage)
  }, [])

  const isMoreInstallments = selectedInstallment && selectedInstallment > 1

  if (!configs.orderBump.showOrderBump) {
    return null
  }

  if (configs?.orderBump && !configs.orderBump?.ids?.length) {
    return (
      <div className="p-6">
        <div className="rounded-lg border-2 border-yellow-900 border-dashed bg-[#FFF6EE] p-6">
          <div className="rounded-lg border-2 border-red-600 bg-red-100 p-5">
            <p className="font-manrope font-semibold text-lg text-red-800 leading-[120%]">
              Erro: nenhum produto cadastrado
            </p>
          </div>
        </div>
      </div>
    )
  }

  const isClassic = configs.orderBump?.cardStyle === 'classic'

  return (
    <div className="my-4">
      <div className="mb-6">
        <h5
          className="text-center font-semibold text-xl"
          style={{
            color: configs.general.typography.color,
            fontFamily: configs.general.typography.fontFamily,
          }}
        >
          🎉 Você tem{' '}
          {`${offerCheckout?.orderBumps.length} ${offerCheckout?.orderBumps.length > 1 ? 'ofertas especiais' : 'oferta especial'}`}
        </h5>
        <p
          className="text-center font-normal"
          style={{
            color: configs.general.typography.color,
            fontFamily: configs.general.typography.fontFamily,
          }}
        >
          {configs.orderBump.headerDescription || ''}
        </p>
      </div>
      <div className="flex flex-col gap-8 px-4">
        {offerCheckout?.orderBumps
          ?.slice()
          ?.sort((a, b) => {
            const aRequired = isOrderBumpRequired(a.id)
            const bRequired = isOrderBumpRequired(b.id)

            if (aRequired && !bRequired) return -1
            if (!aRequired && bRequired) return 1
            return 0
          })
          .map(
            ({ id, thumbnailImage, name, description, originalPrice, newPrice, installments }) => (
              <div
                className="rounded-lg border-[3px] border-yellow-900 border-dashed bg-[#FFF6EE] p-4"
                style={{
                  borderColor: configs.orderBump.borderColor,
                  backgroundColor: configs.orderBump.backgroundColor,
                  opacity: isOrderBumpRequired(id) ? 0.4 : 1,
                }}
                key={id}
              >
                {configs.orderBump.showDescription && description && description?.length > 1 && (
                  <p
                    className="mb-2 font-manrope"
                    style={{
                      fontFamily: configs.orderBump.typography.fontFamily,
                      fontSize: configs.orderBump.typography.descriptionFontSize,
                      color: configs.orderBump.typography.descriptionColor,
                    }}
                  >
                    {description}
                  </p>
                )}
                <button
                  type="button"
                  onClick={(event) => {
                    event.preventDefault()
                    if (orderBumpIds.includes(id)) {
                      handleRemoveOrderBump(id)
                    } else {
                      handleSelectOrderBump(id)
                    }
                  }}
                  className={cn(
                    'flex w-full flex-row flex-wrap gap-4 rounded-lg p-4 sm:flex-nowrap',
                    isOrderBumpRequired(id)
                      ? 'cursor-default'
                      : 'transition-all duration-200 ease-in-out hover:scale-[1.03]',
                  )}
                  style={{
                    backgroundColor: adjustBrightness(configs.orderBump.backgroundColor, 0.6),
                  }}
                  aria-pressed={orderBumpIds.includes(id)}
                  tabIndex={0}
                >
                  {isClassic && (
                    <div className="flex items-center gap-4">
                      <Icon.ArrowOrderBump
                        width={21}
                        height={21}
                        style={{
                          color: configs.orderBump.borderColor,
                        }}
                      />
                      <Checkbox
                        isChecked={orderBumpIds.includes(id)}
                        onCheck={() => {
                          handleSelectOrderBump(id)
                        }}
                        onRemove={() => {
                          handleRemoveOrderBump(id)
                        }}
                      />
                    </div>
                  )}

                  {configs.orderBump.showImage && (
                    <Avatar.Root>
                      <Avatar.Image
                        alt={name}
                        src={thumbnailImage}
                        className="h-[88px] min-h-[88px] w-[88px] min-w-[88px] rounded-lg object-cover"
                      />
                    </Avatar.Root>
                  )}

                  <div className="flex w-full flex-col items-start justify-center">
                    <p
                      className="text-[15px]"
                      style={{
                        color: configs.orderBump.price.baseColor,
                        fontFamily: configs.general.typography.fontFamily,
                      }}
                    >
                      {isOrderBumpRequired(id) ? (
                        <span>Já incluído na oferta</span>
                      ) : (
                        <span>Sim, desejo adicionar</span>
                      )}
                    </p>
                    <p
                      className="text-start font-bold font-manrope"
                      style={{
                        fontFamily: configs.orderBump.typography.fontFamily,
                        fontSize: configs.orderBump.typography.fontSize,
                        color: configs.orderBump.typography.titleColor,
                      }}
                    >
                      {name}
                    </p>
                    {isClassic ? (
                      <div className="flex flex-row flex-wrap">
                        {newPrice !== 0 && newPrice !== originalPrice ? (
                          <p
                            className="font-manrope text-[15px]"
                            style={{
                              color: configs.orderBump.price.baseColor,
                            }}
                          >
                            <span
                              style={{
                                color: configs.orderBump.price.initBaseColor,
                              }}
                            >
                              de{' '}
                              <span className="line-through">
                                {formatCurrency(originalPrice / 100)}
                              </span>
                            </span>{' '}
                            por apenas{' '}
                            <span
                              style={{
                                color: configs.orderBump.price.valueColor,
                              }}
                            >
                              {isMoreInstallments
                                ? `${selectedInstallment}x de ${formatCurrency(
                                    (installments?.find(
                                      (item) => item?.installment === selectedInstallment,
                                    )?.value || 0) / 100,
                                  )}`
                                : formatCurrency(newPrice ? newPrice / 100 : originalPrice / 100)}
                            </span>
                          </p>
                        ) : (
                          <p
                            className="font-manrope text-[15px]"
                            style={{
                              color: configs.orderBump.price.baseColor,
                            }}
                          >
                            <span
                              style={{
                                color: configs.orderBump.price.initBaseColor,
                              }}
                            />{' '}
                            Por apenas{' '}
                            <span
                              style={{
                                color: configs.orderBump.price.valueColor,
                              }}
                            >
                              {isMoreInstallments
                                ? `${selectedInstallment}x de ${formatCurrency(
                                    (installments?.find(
                                      (item) => item?.installment === selectedInstallment,
                                    )?.value || 0) / 100,
                                  )}`
                                : formatCurrency(newPrice ? newPrice / 100 : originalPrice / 100)}
                            </span>
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="flex flex-row flex-wrap items-center justify-between">
                        <div className="flex flex-col gap-2">
                          {newPrice !== 0 && newPrice !== originalPrice ? (
                            <p
                              className="font-manrope text-[15px]"
                              style={{
                                color: configs.orderBump.price.baseColor,
                              }}
                            >
                              <span
                                style={{
                                  color: configs.orderBump.price.initBaseColor,
                                }}
                              >
                                de{' '}
                                <span className="line-through">
                                  {formatCurrency(originalPrice / 100)}
                                </span>
                              </span>{' '}
                              por apenas{' '}
                              <span
                                style={{
                                  color: configs.orderBump.price.valueColor,
                                }}
                              >
                                {isMoreInstallments
                                  ? `${selectedInstallment}x de ${formatCurrency(
                                      (installments?.find(
                                        (item) => item?.installment === selectedInstallment,
                                      )?.value || 0) / 100,
                                    )}`
                                  : formatCurrency(newPrice ? newPrice / 100 : originalPrice / 100)}
                              </span>
                            </p>
                          ) : (
                            <p
                              className="font-manrope text-[15px]"
                              style={{
                                color: configs.orderBump.price.baseColor,
                              }}
                            >
                              <span
                                style={{
                                  color: configs.orderBump.price.initBaseColor,
                                }}
                              />{' '}
                              Por apenas{' '}
                              <span
                                style={{
                                  color: configs.orderBump.price.valueColor,
                                }}
                              >
                                {isMoreInstallments
                                  ? `${selectedInstallment}x de ${formatCurrency(
                                      (installments?.find(
                                        (item) => item?.installment === selectedInstallment,
                                      )?.value || 0) / 100,
                                    )}`
                                  : formatCurrency(newPrice ? newPrice / 100 : originalPrice / 100)}
                              </span>
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {!isClassic && (
                    <div className="flex flex-col justify-end">
                      {orderBumpIds.includes(id) ? (
                        <ButtonModernRemove
                          id={id}
                          onClick={() => {
                            handleRemoveOrderBump(id)
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          className="flex h-min w-full max-w-[133px] items-center gap-3 border border-[#BE8B06] px-3 py-2 font-semibold text-sm text-yellow-900 leading-[120%]"
                          onClick={() => handleSelectOrderBump(id)}
                        >
                          <Icon.Add />
                          Adicionar
                        </button>
                      )}{' '}
                    </div>
                  )}
                </button>
              </div>
            ),
          )}
      </div>
    </div>
  )
}
