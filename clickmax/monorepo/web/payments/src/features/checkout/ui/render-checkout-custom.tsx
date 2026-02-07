import type { GetOfferCheckout2xx } from '@clickmax/payments-sdk'
import { CheckoutOneStep } from './checkout-one-step'
import { CheckoutOneTimeOffer } from './checkout-one-time-offer'
import { CheckoutThreeStep } from './checkout-three-step'
import { CheckoutTwoStep } from './checkout-two-step'

type RenderCheckoutStepProps = {
  offerCheckout: GetOfferCheckout2xx
  offerId: string
  id: string
  affiliateHash?: string
  currentPageId?: string | null
  currentPageUrl?: string | null
  createdLead: boolean
}

export const RenderCheckoutCustom = ({
  id,
  offerCheckout,
  offerId,
  affiliateHash,
  currentPageId,
  currentPageUrl,
  createdLead,
}: RenderCheckoutStepProps) => {
  if (!offerCheckout) return null

  const commonProps = {
    offerCheckout,
    offerId,
    id,
    affiliateHash,
    currentPageId,
    currentPageUrl,
    createdLead,
  }

  if (offerCheckout.isOTO) {
    return <CheckoutOneTimeOffer {...commonProps} />
  }

  switch (offerCheckout.configs?.steps?.stepsLength) {
    case '1':
      return <CheckoutOneStep {...commonProps} />
    case '2':
      return <CheckoutTwoStep {...commonProps} />
    case '3':
      return offerCheckout.requiredAddress ? (
        <CheckoutThreeStep {...commonProps} />
      ) : (
        <CheckoutTwoStep {...commonProps} />
      )
    default:
      return null
  }
}
