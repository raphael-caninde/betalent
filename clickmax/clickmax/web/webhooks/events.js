import { Dispatcher } from '@clickmax/base-events'
import {
  IoPayInvoiceV1,
  IoPaySellerV1,
  IoPaySubscriptionV1,
  IoPayTransactionV1,
  IoPayTransferV1,
  PagarmeSellerV1,
  PagarmeSubscriptionV1,
  PagarmeTransactionV1,
  PagarmeInvoiceV1,
  PagarmeTransferV1,
} from '@clickmax/payments-events'
import { CrmLeadCreateV1 } from '@clickmax/crm-events'
import { IgamingCreatedIntegrationV1 } from '@clickmax/igaming-events'

export function createDispatcher(
  eventsDb,
  logger,
) {
  return new Dispatcher({
    events: [
      IoPayInvoiceV1,
      IoPaySellerV1,
      IoPaySubscriptionV1,
      IoPayTransactionV1,
      IoPayTransferV1,
      PagarmeSellerV1,
      PagarmeSubscriptionV1,
      PagarmeTransactionV1,
      PagarmeInvoiceV1,
      PagarmeTransferV1,
      CrmLeadCreateV1,
      IgamingCreatedIntegrationV1,
    ],
    handlers: [],
    eventsDb,
    serviceSlug: 'webhooks',
    logger,
    context: {},
  })
}
