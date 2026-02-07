import type { GetCheckoutDetails2xx } from '@clickmax/payments-sdk'
import { format } from 'date-fns'
import * as Icon from '@/shared/ui/icons'
import { ProductInfoPayment } from '@/shared/ui/info-payment'

type TicketPaymentComponentProps = {
  checkoutDetails: GetCheckoutDetails2xx
  checkoutId: string
}

export const SuccessPaymentComponent = ({
  checkoutDetails,
  checkoutId,
}: TicketPaymentComponentProps) => {
  if (checkoutDetails.type === 'boleto') return null

  const formattedDate = format(checkoutDetails.createdAt, 'dd/MM/yyyy')

  return (
    <div className="flex flex-col gap-8 md:flex-row">
      <div className="flex w-full gap-6">
        <Icon.SuccessCheck />
        <h1 className="font-manrope font-medium text-[24px] text-black-base leading-[120%] sm:text-[32px]">
          Compra realizada com sucesso.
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

        <p className="font-manrope font-medium text-base text-black-base leading-[150%]">
          Enviamos as informações da compra no{' '}
          <strong className="font-bold font-manrope text-base text-black-base leading-[150%]">
            {checkoutDetails.buyerEmail}
          </strong>
        </p>

        <div className="flex flex-col justify-between gap-6 sm:flex-row">
          <p className="font-manrope font-medium text-base text-black-base leading-[150%]">
            Código da transação: {checkoutId}
          </p>

          <p className="font-manrope font-medium text-base text-black-base leading-[150%]">
            {formattedDate}
          </p>
        </div>

        <hr />

        <div>
          <p className="font-bold font-manrope text-base text-black-base leading-[150%]">
            Precisa de ajuda com a sua compra?
          </p>
          <p className="font-manrope font-normal text-base text-black-base leading-[150%]">
            Entre em contato com o suporte:{' '}
            <a href={`mailto:${checkoutDetails.sellerEmail}`}>{checkoutDetails.sellerEmail}</a>
          </p>
        </div>
      </div>
    </div>
  )
}
