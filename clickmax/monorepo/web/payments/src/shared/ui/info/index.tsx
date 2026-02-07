import type { GetOfferCheckout2xxMethodsAnyOfCreditInstallmentsItem } from '@clickmax/payments-sdk'
import * as Avatar from '@radix-ui/react-avatar'
import { formatCurrency } from '@/shared/lib/currency-formatter'

type Product = {
  image?: string
  name: string
  originalPrice: number
  newPrice: number
  installment?: GetOfferCheckout2xxMethodsAnyOfCreditInstallmentsItem[]
  gracePeriod?: number
}

type ProductInfoProps = {
  size: 'small' | 'medium'
  product?: Product
  isRecurrent?: boolean
}

export const ProductInfo = ({ product, isRecurrent = false }: ProductInfoProps) => {
  if (!product?.name) {
    return (
      <div className="flex w-full gap-6 rounded-2xl bg-white p-6">
        <div className="rounded-lg border-[2px] border-red-600 bg-red-100">
          <p className="p-6 font-manrope font-semibold text-lg text-red-600 leading-[120%]">
            Erro: nenhum produto cadastrado
          </p>
        </div>
      </div>
    )
  }

  const showInitialValue = product.newPrice !== 0 && product.newPrice !== product.originalPrice
  const showInstallment =
    (product?.installment?.length && product?.installment[0]?.installment === 1
      ? true
      : product.installment && product?.installment[0]?.installment! > 1) || false
  const installmentNumber = product?.installment?.[product?.installment.length - 1]?.installment
  const finalValue = (product.newPrice || product.originalPrice) / 100
  const installmentValue =
    (product.installment && product?.installment[product?.installment.length - 1]?.value! / 100) ||
    finalValue

  return (
    <div className="flex flex-col rounded-lg border border-[#E4E4E7] bg-white">
      <div className="flex w-full gap-4 p-4 sm:p-6">
        <Avatar.Root>
          <Avatar.Image
            alt={product.name}
            src={product?.image}
            className="h-[80px] min-w-[80px] max-w-[80px] rounded-lg object-cover sm:h-[160px] sm:min-w-[160px] sm:max-w-[160px]"
          />
        </Avatar.Root>

        <div className="flex flex-col justify-between gap-1">
          <h2 className="font-manrope font-semibold text-gray-900 text-sm leading-[21.6px] sm:text-lg">
            {product.name}
          </h2>

          <div>
            {isRecurrent ? (
              <>
                {showInitialValue && (
                  <p className="font-manrope font-semibold text-gray-500 text-sm leading-[120%] line-through">
                    De: {formatCurrency(product.originalPrice / 100)} mensal
                  </p>
                )}
                <p className="font-manrope font-semibold text-gray-900 text-lg leading-[120%]">
                  <span className="font-manrope font-semibold text-2xl text-emerald-700 leading-[120%]">
                    {!!product.gracePeriod && product.gracePeriod > 0
                      ? formatCurrency(0)
                      : `${formatCurrency(installmentValue)} mensal`}
                  </span>
                </p>
              </>
            ) : (
              <>
                {showInitialValue && (
                  <p className="font-manrope font-semibold text-gray-500 text-sm leading-[120%] line-through">
                    De: {formatCurrency(product.originalPrice / 100)}
                  </p>
                )}
                <p className="font-manrope font-semibold text-gray-900 text-lg leading-[120%]">
                  {showInstallment ? `${installmentNumber}x ` : ''}
                  <span className="font-manrope font-semibold text-2xl text-emerald-700 leading-[120%]">
                    {formatCurrency(installmentValue)}
                  </span>
                </p>
                {
                  <p className="font-manrope font-medium text-gray-900 text-sm leading-[150%]">
                    ou {formatCurrency(finalValue)} à vista
                  </p>
                }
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
