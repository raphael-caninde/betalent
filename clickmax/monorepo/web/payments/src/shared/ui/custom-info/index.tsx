import type { GetOfferCheckout2xxMethodsAnyOfCreditInstallmentsItem } from '@clickmax/payments-sdk'
import * as Avatar from '@radix-ui/react-avatar'
import { useEffect, useState } from 'react'
import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/shared/lib/currency-formatter'
import { useConfigs } from '@/shared/model/use-configs'

type Product = {
  image?: string
  name: string
  originalPrice: number
  newPrice: number
  installment?: GetOfferCheckout2xxMethodsAnyOfCreditInstallmentsItem[]
  gracePeriod?: number
}

type ProductInfoCustomProps = {
  product?: Product
  isRecurrent?: boolean
}

function ProductAvatar({ product, configsStyle }: { product: Product; configsStyle: string }) {
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    if (!product?.image) {
      setImageFailed(true)
      return
    }
    const img = new window.Image()
    img.src = product.image
    img.onload = () => setImageFailed(false)
    img.onerror = () => setImageFailed(true)
  }, [product?.image])

  if (imageFailed) return null

  return (
    <Avatar.Root>
      <Avatar.Image
        alt={product.name}
        src={product?.image}
        className={cn(
          'h-[80px] w-[80px] rounded-lg object-cover md:h-[160px] md:min-w-[160px] md:max-w-[160px]',
          {
            'h-[80px] w-[80px] md:h-[80px] md:min-w-[80px] md:max-w-[80px]':
              configsStyle === 'small',
          },
        )}
      />
      <Avatar.Fallback className="flex h-full w-full items-center justify-center rounded-lg bg-gray-200 text-gray-500">
        {product.name.charAt(0).toUpperCase()}
      </Avatar.Fallback>
    </Avatar.Root>
  )
}

export const ProductInfoCustom = ({ product, isRecurrent = false }: ProductInfoCustomProps) => {
  const { configs } = useConfigs()

  if (!product?.name) {
    return (
      <div className="flex w-full gap-6 rounded-2xl p-6">
        <div className="rounded-lg border-[2px] border-red-600 bg-red-100">
          <p className="p-6 font-manrope font-semibold text-lg text-red-600 leading-[120%]">
            Erro: nenhum produto cadastrado
          </p>
        </div>
      </div>
    )
  }

  const showInitialValue = product.newPrice !== 0 && product.newPrice !== product.originalPrice
  const showInstallment = (product?.installment && product?.installment.length > 1) || false
  const installmentNumber = product?.installment?.[product?.installment.length - 1]?.installment
  const finalValue = (product.newPrice || product.originalPrice) / 100
  const installmentValue =
    (product.installment && product?.installment[product?.installment.length - 1]?.value! / 100) ||
    finalValue

  return (
    <div className="flex flex-col rounded-lg border border-[#E4E4E7] bg-white">
      <div className="flex w-full gap-4 p-4 sm:p-6">
        {configs.product.showImage && (
          <ProductAvatar product={product} configsStyle={configs.product.style} />
        )}

        <div
          className={cn('flex flex-col justify-between gap-2', {
            'w-full max-w-[600px] flex-row flex-wrap': configs.product.style === 'small',
          })}
        >
          <h2
            className="font-manrope font-semibold text-gray-900 text-sm leading-[21.6px] sm:text-lg"
            style={{
              color: configs.product.typography.fontColor,
              fontFamily: configs.product.typography.fontFamily,
              fontSize: configs.product.typography.fontSize,
            }}
          >
            {product.name}
          </h2>

          <div>
            {isRecurrent ? (
              <>
                {showInitialValue && (
                  <p
                    className="font-manrope font-semibold text-gray-500 text-sm leading-[120%] line-through"
                    style={{ color: configs.product.price.baseColor }}
                  >
                    De: {formatCurrency(product.originalPrice / 100)} mensal
                  </p>
                )}
                <p
                  className="font-manrope font-semibold text-gray-900 text-lg leading-[120%]"
                  style={{ color: configs.product.price.baseColor }}
                >
                  <span
                    className="font-manrope font-semibold text-2xl text-emerald-700 leading-[120%]"
                    style={{ color: configs.product.price.valueColor }}
                  >
                    {!!product.gracePeriod && product.gracePeriod > 0
                      ? formatCurrency(0)
                      : `${formatCurrency(installmentValue)} mensal`}
                  </span>
                </p>
              </>
            ) : (
              <>
                {showInitialValue && (
                  <p
                    className="font-manrope font-semibold text-gray-500 text-sm leading-[120%] line-through"
                    style={{ color: configs.product.price.initBaseColor }}
                  >
                    De: {formatCurrency(product.originalPrice / 100)}
                  </p>
                )}

                <p
                  className="font-manrope font-semibold text-gray-900 text-lg leading-[120%]"
                  style={{ color: configs.product.price.baseColor }}
                >
                  {showInstallment ? `${installmentNumber}x ` : ''}
                  <span
                    className="font-manrope font-semibold text-2xl text-emerald-700 leading-[120%]"
                    style={{ color: configs.product.price.valueColor }}
                  >
                    {formatCurrency(installmentValue)}
                  </span>
                </p>
                <p
                  className="font-manrope font-medium text-gray-900 text-sm leading-[150%]"
                  style={{ color: configs.product.price.baseColor }}
                >
                  ou {formatCurrency(finalValue)} à vista
                </p>
              </>
            )}
          </div>
        </div>
      </div>

      {!!product.gracePeriod && product.gracePeriod > 0 && (
        <div className="flex w-full border-[#E4E4E7] border-t p-4 sm:p-6">
          <p className="font-inter font-normal text-[#18181B80] text-xs leading-[18px]">
            <span className="font-bold text-[#000000]">Grátis por {product.gracePeriod} dias.</span>{' '}
            Após este período, o valor da sua assinatura será de {formatCurrency(installmentValue)}
            /mês.
          </p>
        </div>
      )}
    </div>
  )
}
