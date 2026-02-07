import { UserCreatedV1, UserEmailUpdatedV1, UserMobileNotifyV1 } from '@clickmax/api-events'
import { Dispatcher, eventsPluginFactory } from '@clickmax/base-events'
import { CrmLeadCreateV1, CrmLeadUpsertV2 } from '@clickmax/crm-events'
import {
  HermesSendTemplateEmailV1,
  HermesWhatsappRegisterInstanceV1,
  HermesWhatsappUnregisterInstanceV1,
} from '@clickmax/hermes-events'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { EventsKyselyDb } from '@clickmax/models/events'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import {
  CardRefusedV1,
  CartAbandonmentV1,
  CheckoutAttemptV1,
  CheckoutBoletoGeneratedV1,
  CheckoutChargebackRequestedV1,
  CheckoutInternalV1,
  CheckoutPageAccessV1,
  CheckoutPixGeneratedV1,
  CheckoutRefundRequestedV1,
  CheckoutSubscriptionCanceledV1,
  CheckoutSubscriptionCardChangedV1,
  CheckoutSubscriptionCreatedV1,
  CheckoutTransactionCreatedV1,
  CheckoutTransactionErrorV1,
  CheckoutTransactionPaidV1,
  IoPayInvoiceV1,
  IoPaySellerV1,
  IoPaySubscriptionV1,
  IoPayTransactionV1,
  IoPayTransferV1,
  MembershipUserCreationV1,
  OverdueBoletoV1,
  PixExpiredV1,
  SellerCreatedV1,
  TrialExpiredV1,
} from '@clickmax/payments-events'
import type {
  FastifyBaseLogger,
  FastifyInstance,
  FastifyPluginCallback,
  FastifyTypeProviderDefault,
  RawServerDefault,
} from 'fastify'
import type { JobDispatcher } from '../queue/dispatcher.js'
import type { ConfigurationSchema } from '../util/configuration.js'
import { Env } from '../util/environment.js'
import { CheckoutBoletoGeneratedV1Listener } from './boleto-generated.js'
import { CheckoutInternalV1Listener } from './checkout-internal.js'
import { CrmLeadCreateV1Listener } from './crm-lead-creation.js'
import { IoPayInvoiceV1Listener } from './iopay-invoice.js'
import { IoPaySellerV1Listener } from './iopay-seller.js'
import { IoPaySubscriptionV1Listener } from './iopay-subscription.js'
import { IoPayTransactionV1Listener } from './iopay-transaction.js'
import { IoPayTransferV1Listener } from './iopay-transfer.js'
import { MembershipUserCreationV1Listener } from './membership-user-creation.js'
import { CheckoutPixGeneratedV1Listener } from './pix-generated.js'
import { CheckoutTransactionPaidV1Listener } from './transaction-paid.js'
import { UserEmailUpdatedV1Listener } from './user-email-update.js'

export type PaymentsEventDispatcher = ReturnType<typeof createDispatcher>

declare module 'fastify' {
  interface FastifyInstance {
    dispatcher: PaymentsEventDispatcher
  }
}

export interface DispatcherContext {
  db: ClickmaxKyselyDb
  eventsDb: EventsKyselyDb
  paymentsDb: PaymentsKyselyDb
  productsDb: ProductsKyselyDb
  config: ConfigurationSchema
  logger: FastifyBaseLogger
  paymentsServices: FastifyInstance['paymentsServices']
  jobDispatcher?: JobDispatcher
}

export function createDispatcher(
  db: ClickmaxKyselyDb,
  eventsDb: EventsKyselyDb,
  paymentsDb: PaymentsKyselyDb,
  productsDb: ProductsKyselyDb,
  config: ConfigurationSchema,
  logger: FastifyBaseLogger,
  mode: 'api' | 'worker',
  paymentsServices: FastifyInstance['paymentsServices'],
  jobDispatcher?: JobDispatcher,
) {
  return new Dispatcher({
    events: [
      CardRefusedV1,
      CartAbandonmentV1,
      CheckoutAttemptV1,
      CheckoutBoletoGeneratedV1,
      CheckoutChargebackRequestedV1,
      CheckoutInternalV1,
      CheckoutPageAccessV1,
      CheckoutPixGeneratedV1,
      CheckoutRefundRequestedV1,
      CheckoutSubscriptionCanceledV1,
      CheckoutSubscriptionCardChangedV1,
      CheckoutSubscriptionCreatedV1,
      CheckoutTransactionCreatedV1,
      CheckoutTransactionErrorV1,
      CheckoutTransactionPaidV1,
      CrmLeadCreateV1,
      CrmLeadUpsertV2,
      HermesSendTemplateEmailV1,
      HermesWhatsappRegisterInstanceV1,
      HermesWhatsappUnregisterInstanceV1,
      IoPayInvoiceV1,
      IoPaySellerV1,
      IoPaySubscriptionV1,
      IoPayTransactionV1,
      IoPayTransferV1,
      MembershipUserCreationV1,
      OverdueBoletoV1,
      PixExpiredV1,
      SellerCreatedV1,
      TrialExpiredV1,
      UserCreatedV1,
      UserEmailUpdatedV1,
      UserMobileNotifyV1,
    ],
    handlers: [
      CheckoutBoletoGeneratedV1Listener,
      CheckoutInternalV1Listener,
      CheckoutPixGeneratedV1Listener,
      CheckoutTransactionPaidV1Listener,
      CrmLeadCreateV1Listener,
      IoPayInvoiceV1Listener,
      IoPaySellerV1Listener,
      IoPaySubscriptionV1Listener,
      IoPayTransactionV1Listener,
      IoPayTransferV1Listener,
      MembershipUserCreationV1Listener,
      UserEmailUpdatedV1Listener,
    ],
    eventsDb,
    logger,
    serviceSlug:
      mode === 'api' ? Env.CLICKMAX_PAYMENTS_EVENTS_SLUG : Env.CLICKMAX_PAYMENTS_WORKER_EVENTS_SLUG,
    context: {
      db,
      paymentsServices,
      eventsDb,
      paymentsDb,
      productsDb,
      config,
      logger,
      jobDispatcher,
    },
  })
}

export const eventsPlugin: FastifyPluginCallback<
  { config: ConfigurationSchema; mode: 'api' | 'worker'; jobDispatcher?: JobDispatcher },
  RawServerDefault,
  FastifyTypeProviderDefault,
  FastifyBaseLogger
> = eventsPluginFactory({
  listen: true,
  factory(scope, pluginOptions) {
    return createDispatcher(
      scope.clickmaxDb,
      scope.eventsDb,
      scope.paymentsDb,
      scope.productsDb,
      pluginOptions.config,
      scope.log,
      pluginOptions.mode,
      scope.paymentsServices,
      pluginOptions.jobDispatcher,
    )
  },
})
