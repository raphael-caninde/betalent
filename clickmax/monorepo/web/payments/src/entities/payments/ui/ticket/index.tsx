import type { GetCheckoutDetails2xx } from '@clickmax/payments-sdk'
import { addDays, format } from 'date-fns'
import { useState } from 'react'
import { handleCopyToClipboard } from '@/shared/lib/handle-copy-clipboard'
import { ProductInfoPayment } from '@/shared/ui/info-payment'
import Spinner from '@/shared/ui/spinner'
import { Tooltip } from '@/shared/ui/tooltip'
import { handleOpenLink } from '../../model/handle-open-link'

type TicketPaymentComponentProps = {
  checkoutDetails: GetCheckoutDetails2xx
  checkoutId: string
}

export const TicketPaymentComponent = ({
  checkoutDetails,
  checkoutId,
}: TicketPaymentComponentProps) => {
  const [tooltipOpen, setTooltipOpen] = useState(false)

  if (checkoutDetails.type !== 'boleto') return null

  const barCode = checkoutDetails.barcode
  const boletoUrl = checkoutDetails.boletoUrl
  const date = checkoutDetails.createdAt

  const oldDate = new Date(date)
  const newDate = addDays(oldDate, 3)
  const formattedDate = format(newDate, 'dd/MM/yyyy')

  return (
    <div className="flex flex-col gap-8 md:flex-row">
      <div className="flex w-full gap-6">
        <Spinner className="h-[36px] w-[36px] fill-[#047857] text-gray-400" />
        <h1 className="font-manrope font-medium text-[24px] text-black-base leading-[120%] sm:text-[32px]">
          Aguardando conclusão do pagamento
        </h1>
      </div>
      <div className="flex w-full flex-col gap-12">
        <ProductInfoPayment
          name={checkoutDetails.product}
          transactionId={checkoutId}
          value={checkoutDetails.amount}
          image={checkoutDetails?.thumbnailImage || ''}
        />

        <hr />

        <div className="flex flex-col gap-6">
          <p className="font-manrope font-medium text-black-base text-sm leading-[150%]">
            Para finalizar, pague o boleto até {formattedDate}. Você receberá um e-mail com os
            detalhes da sua compra.
          </p>

          <div className="flex flex-col gap-4 sm:flex-row">
            <button
              className="h-[40px] w-full rounded-[32px] border border-gray-400 px-4 py-2 font-manrope font-semibold text-[13px] text-black-base leading-[120%] hover:border-gray-500"
              type="button"
              onClick={() => {
                handleOpenLink(boletoUrl)
              }}
            >
              Visualizar boleto
            </button>

            <Tooltip text="Código copiado!" open={tooltipOpen}>
              <button
                type="button"
                className="h-[40px] w-full rounded-[32px] bg-primary-700 px-4 py-2 font-manrope font-semibold text-[13px] text-white leading-[120%] hover:bg-primary-800"
                onClick={() => {
                  handleCopyToClipboard(barCode)
                  setTooltipOpen(true)
                  setTimeout(() => setTooltipOpen(false), 1500)
                }}
              >
                Copiar código de barras
              </button>
            </Tooltip>
          </div>
        </div>
      </div>
    </div>
  )
}
