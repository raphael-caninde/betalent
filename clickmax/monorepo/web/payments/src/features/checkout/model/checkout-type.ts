import type { GetOfferCheckout2xx } from '@clickmax/payments-sdk'

export type CheckoutDefaultProps = {
  offerCheckout: GetOfferCheckout2xx
  offerId: string
  id: string
  affiliateHash?: string
  currentPageId?: string | null
  currentPageUrl?: string | null
}
