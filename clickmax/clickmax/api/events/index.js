import { Dispatcher } from '@clickmax/base-events'
import { CheckoutTransactionPaidV1, CheckoutSubscriptionCreatedV1 } from '@clickmax/payments-events'
import { UserCreateV1, UserCreatedV1, UserEmailUpdatedV1 } from '@clickmax/api-events'
import { CheckoutSubscriptionCreatedV1Listener } from './checkout-subscription-created.js'
import { CheckoutTransactionPaidV1Listener } from './checkout-transaction-paid.js'
import { MembersReplicatedV1 } from '@clickmax/members-area-events'
import { UserCreateV1Listener } from './user-create.js'
import { CrmLeadCreateV1 } from '@clickmax/crm-events'

export function createDispatcher(
  eventsDb,
  createUser,
  logger,
) {
  return new Dispatcher({
    events: [CheckoutSubscriptionCreatedV1, CheckoutTransactionPaidV1, UserCreatedV1, MembersReplicatedV1, UserCreateV1, UserEmailUpdatedV1, CrmLeadCreateV1],
    handlers: [CheckoutSubscriptionCreatedV1Listener, CheckoutTransactionPaidV1Listener, UserCreateV1Listener],
    eventsDb,
    serviceSlug: 'api',
    logger,
    context: { createUser, eventsDb, logger },
  })
}
