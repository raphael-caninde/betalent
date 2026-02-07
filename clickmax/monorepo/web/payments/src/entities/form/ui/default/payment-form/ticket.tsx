import type { GetOfferCheckout2xx } from '@clickmax/payments-sdk'
import { PaymentErrorsInfo } from '@/entities/form/lib/payment-errors'
import type { ErrorGenerateCheckout } from '@/entities/form/model/generate-checkout'
import { Button } from '@/shared/ui/button'
import * as Icon from '@/shared/ui/icons'
import { PurchaseSummary } from '@/shared/ui/purchase-summary'
import { SafeBuy } from '@/shared/ui/safe-buy'

type TicketInfoProps = {
  offerCheckout: GetOfferCheckout2xx
  responseErrorPayments?: ErrorGenerateCheckout
  handleSubmit: () => Promise<void>
}

export const TicketInfo = ({
  handleSubmit,
  offerCheckout,
  responseErrorPayments,
}: TicketInfoProps) => {
  return (
    <div className="flex w-full flex-col">
      <hr className="w-full pb-6" />
      {responseErrorPayments?.message ? (
        <div className="mb-2 flex flex-row items-center gap-2 rounded-lg bg-red-100 p-3">
          <Icon.IconError />
          <p className="font-manrope font-medium text-[13px] text-black-base leading-[120%]">
            {PaymentErrorsInfo({
              error: responseErrorPayments.message,
            })}
          </p>
        </div>
      ) : null}

      <PurchaseSummary
        className="rounded-t-2xl rounded-b-none p-0"
        rate={0}
        shipping={0}
        discount={
          offerCheckout?.newPrice ? offerCheckout?.originalPrice - offerCheckout?.newPrice : 0
        }
        showDiscount
        value={offerCheckout.newPrice ? offerCheckout.newPrice : offerCheckout?.originalPrice}
      />

      <div className="mt-6 mb-6 flex w-full flex-col rounded-b-2xl bg-white">
        {!offerCheckout?.isPreview && (
          <Button
            onClick={() => {
              void handleSubmit()
            }}
          >
            Comprar
          </Button>
        )}
      </div>

      <SafeBuy />
    </div>
  )
}
