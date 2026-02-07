import type { GetOfferCheckout2xx } from '@clickmax/payments-sdk'
import { PaymentErrorsInfo } from '@/entities/form/lib/payment-errors'
import type { ErrorGenerateCheckout } from '@/entities/form/model/generate-checkout'
import { useConfigs } from '@/shared/model/use-configs'
import { ButtonCustom } from '@/shared/ui/button-custom'
import * as Icon from '@/shared/ui/icons'
import { PurchaseSummaryCustom } from '@/shared/ui/purchase-summary-custom'
import { OrderBumpCustom } from '../order-bump-custom'

type TicketInfoProps = {
  offerCheckout: GetOfferCheckout2xx
  responseErrorPayments?: ErrorGenerateCheckout
  handleSubmit: () => Promise<void>
  loading?: boolean
}

export const TicketInfo = ({
  handleSubmit,
  offerCheckout,
  responseErrorPayments,
  loading,
}: TicketInfoProps) => {
  const { configs } = useConfigs()

  return (
    <div className="flex w-full flex-col gap-2">
      <OrderBumpCustom offerCheckout={offerCheckout} />

      {responseErrorPayments?.message ? (
        <div className="mt-2 mb-2 flex flex-row items-center gap-2 rounded-lg bg-red-100 p-3">
          <Icon.IconError />
          <p className="font-manrope font-medium text-[13px] text-black-base leading-[120%]">
            {PaymentErrorsInfo({
              error: responseErrorPayments.message,
            })}
          </p>
        </div>
      ) : null}

      <PurchaseSummaryCustom
        name={offerCheckout?.name || ''}
        rate={0}
        shipping={0}
        discount={
          offerCheckout?.newPrice ? offerCheckout?.originalPrice - offerCheckout?.newPrice : 0
        }
        showDiscount
        newValue={offerCheckout?.newPrice}
        originalValue={offerCheckout.originalPrice}
        value={offerCheckout.newPrice ? offerCheckout.newPrice : offerCheckout?.originalPrice}
        orderBump={offerCheckout?.orderBumps}
      />
      <div className="mt-6 mb-6 flex w-full flex-col rounded-b-2xl">
        {!offerCheckout?.isPreview && (
          <ButtonCustom
            onClick={() => {
              void handleSubmit()
            }}
            loading={loading}
          >
            {configs.buttons.text.step3 || 'Comprar'}
          </ButtonCustom>
        )}
      </div>
    </div>
  )
}
