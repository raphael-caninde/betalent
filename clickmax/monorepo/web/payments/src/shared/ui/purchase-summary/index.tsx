import { cn } from '@/shared/lib/classnames'
import { formatCurrency } from '@/shared/lib/currency-formatter'

type PurchaseSummaryProps = {
  showRate?: boolean
  rate: number
  showShipping?: boolean
  shipping: number
  showDiscount?: boolean
  discount: number
  productName?: string
  value: number
  gracePeriod?: number
  className?: string
}

export const PurchaseSummary = ({
  rate,
  shipping,
  discount,
  showDiscount,
  showRate,
  showShipping,
  productName,
  value,
  gracePeriod,
  className = '',
}: PurchaseSummaryProps) => {
  const total = value / 100

  return (
    <div className={cn('mt-4 flex w-full flex-col', className)}>
      <p className="mb-4 font-bold font-inter text-[#1F2123] text-xs uppercase leading-[150%]">
        Resumo da sua Compra
      </p>

      <div className="mb-4 h-[1px] w-full bg-[#E4E4E7]" />

      {!!gracePeriod && gracePeriod > 0 && (
        <div className="mb-4 flex w-full flex-col gap-2 border-[#E4E4E7] border-b pb-4">
          <div className="flex w-full items-center justify-between">
            <p className="font-inter font-semibold text-[#18181BCC] text-sm leading-[100%]">
              {productName}
            </p>
            <p className="font-inter font-semibold text-[#18181BCC] text-sm leading-[100%]">
              {formatCurrency(0)}
            </p>
          </div>

          <p className="font-inter font-normal text-[#18181B80] text-xs leading-[18px]">
            <span className="font-bold text-[#8b8b8d]">* Grátis por {gracePeriod} dias.</span>
            Após este período, o valor da sua assinatura será de {formatCurrency(total)}/mês.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-4">
        {showRate && (
          <div className="flex w-full justify-between">
            <p className="font-inter font-medium text-gray-600 text-xs leading-[150%]">Taxas</p>
            <p className="font-inter font-medium text-gray-900 text-xs leading-[150%]">
              + {formatCurrency(rate)}
            </p>
          </div>
        )}

        {showShipping && (
          <div className="flex w-full justify-between">
            <p className="font-inter font-medium text-gray-600 text-xs leading-[150%]">Frete</p>
            <p className="font-inter font-medium text-gray-900 text-xs leading-[150%]">
              {shipping === 0 ? 'Grátis' : formatCurrency(shipping)}
            </p>
          </div>
        )}

        {showDiscount && discount > 0 && (
          <div className="flex w-full justify-between">
            <p className="font-inter font-medium text-gray-600 text-xs leading-[150%]">Desconto</p>
            <p className="font-inter font-medium text-red-800 text-xs leading-[150%]">
              - {formatCurrency(discount / 100)}
            </p>
          </div>
        )}
      </div>

      <div className="flex w-full justify-between">
        <p className="font-bold font-inter text-[#18181bcc] text-sm">Total a pagar</p>
        <p className="font-bold font-inter text-[#16A34A] text-sm">
          {formatCurrency(!!gracePeriod && gracePeriod > 0 ? 0 : total)}
        </p>
      </div>
    </div>
  )
}
