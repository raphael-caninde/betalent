import { UnrecoverableError } from 'bullmq'
import type { ProcessorContext } from '../queue/context.js'
import { JobTypes, type PaymentsParamsSchema } from '../queue/models.js'
import { assertType } from '../util/types.js'
import { processOverdueBoleto } from './boleto/overdue.js'
import { processAbandonedCart } from './cart/abandonment.js'
import { processCheckoutOfferJob } from './checkoutOffer/process.js'
import { processPixExpired } from './pix/expiration.js'
import { updatePendingPix } from './pix/update.js'
import { processPlansSubscriptionCancelOrPause } from './plans-subscriptions-cancel-or-pause/check-pending-requests.js'
import { processSinglePurchaseRenewal } from './renewal/single-purchase-renewal.js'
import { processExpiredTrial } from './trial/expiration.js'

export function processJob(data: PaymentsParamsSchema, context: ProcessorContext) {
  switch (data.type) {
    case 'cart_abandonment':
      return processAbandonedCart(data, context)
    case 'overdue_boleto':
      return processOverdueBoleto(data, context)
    case 'pix_expired':
      return processPixExpired(data, context)
    case 'pending_pix':
      return updatePendingPix(context)
    case 'trial_expired':
      return processExpiredTrial(context)
    case 'checkout_offer':
      return processCheckoutOfferJob(data, context)
    case 'single_purchase_renewal':
      return processSinglePurchaseRenewal(data, context)
    case JobTypes.plans_subscription_cancel_or_pause:
      return processPlansSubscriptionCancelOrPause(data, context)
    default:
      assertType<typeof data, never>(true)
      throw new UnrecoverableError('Unknown job type')
  }
}
