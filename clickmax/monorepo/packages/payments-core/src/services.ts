/// <reference types="@clickmax/storage" />
/// <reference types="@fastify/redis" />

import type { AffiliatesKyselyDb } from '@clickmax/models/affiliates'
import type { ApiKyselyDb } from '@clickmax/models/api'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { CrmKyselyDb } from '@clickmax/models/crm'
import type { FlowsKyselyDb } from '@clickmax/models/flows'
import type { FunnelsKyselyDb } from '@clickmax/models/funnels'
import type { PaymentsKyselyDb } from '@clickmax/models/payments'
import type { ProductsKyselyDb } from '@clickmax/models/products'
import type { FastifyQueues } from '@clickmax/queues'
import type { StorageS3 } from '@clickmax/storage'
import type { FastifyBaseLogger, FastifyInstance } from 'fastify'
import type { Redis } from 'ioredis'
import { AutocompleteService } from './autocomplete/services.js'
import { BuyerService } from './buyers/services.js'
import { CardService } from './cards/services.js'
import { CheckoutService } from './checkout/services.js'
import { CheckoutInternalService } from './checkout-internal/services.js'
import { CustomCheckoutService } from './custom-checkouts/services.js'
import { DashboardService } from './dashboard/services.js'
import type { PaymentsEventDispatcher } from './events/dispatcher.js'
import { GatewaySellerBankAccountService } from './gateway-seller-bank-accounts/services.js'
import { GatewaySellerService } from './gateway-sellers/services.js'
import { GatewayService } from './gateways/services.js'
import { LeadService } from './leads/services.js'
import { MembershipService } from './memberships/services.js'
import { PlansService } from './plans/service.js'
import { ReportService } from './reports/services.js'
import { SellerService } from './sellers/services.js'
import { SplitService } from './splits/services.js'
import { SubscriptionService } from './subscription/services.js'
import { TrackingService } from './trackings/services.js'
import { TransactionService } from './transactions/services.js'
import { UsersService } from './users/services.js'
import { WithdrawService } from './withdraws/services.js'

export type CoreServices = ReturnType<typeof createCoreServices>

declare module 'fastify' {
  interface FastifyInstance {
    paymentsServices: {
      buyer: BuyerService
      card: CardService
      checkout: CheckoutService
      checkoutInternal: CheckoutInternalService
      customCheckout: CustomCheckoutService
      gateway: GatewayService
      gatewaySeller: GatewaySellerService
      gatewaySellerBankAccount: GatewaySellerBankAccountService
      leads: LeadService
      membership: MembershipService
      seller: SellerService
      split: SplitService
      subscription: SubscriptionService
      transaction: TransactionService
      withdraw: WithdrawService
      dashboard: DashboardService
      tracking: TrackingService
      reports: ReportService
      plans: PlansService
      autocomplete: AutocompleteService
      users: UsersService
    }
  }
}

export function createCoreServices(
  db: ClickmaxKyselyDb,
  paymentsDb: PaymentsKyselyDb,
  productsDb?: ProductsKyselyDb,
  affiliatesDb?: AffiliatesKyselyDb,
  s3?: StorageS3,
  redis?: Redis,
  log?: FastifyBaseLogger,
  queues?: FastifyQueues,
  funnelsDb?: FunnelsKyselyDb,
  crmDb?: CrmKyselyDb,
  apiDb?: ApiKyselyDb,
  flowsDb?: FlowsKyselyDb,
  getDispatcher?: () => PaymentsEventDispatcher,
): FastifyInstance['paymentsServices'] {
  const splitService = new SplitService(paymentsDb)
  const buyerService = new BuyerService(paymentsDb, redis!, productsDb!, s3!)
  const usersService = new UsersService(db, redis!, getDispatcher!)
  const checkoutService = new CheckoutService(
    queues!,
    productsDb!,
    paymentsDb,
    log!,
    redis!,
    buyerService!,
    apiDb!,
    usersService,
  )
  const gatewaySellerBankAccountService = new GatewaySellerBankAccountService(paymentsDb)
  const gatewaySellerService = new GatewaySellerService(paymentsDb)
  const leadService = new LeadService(paymentsDb, crmDb!)
  const trackingService = new TrackingService(paymentsDb)
  const transactionService = new TransactionService(
    paymentsDb,
    productsDb!,
    crmDb!,
    apiDb!,
    splitService,
    s3!,
    queues!,
    log!,
    redis!,
    leadService,
    checkoutService,
    db!,
    getDispatcher!,
    usersService,
  )
  const subscriptionService = new SubscriptionService(
    paymentsDb,
    productsDb!,
    splitService,
    queues!,
    redis!,
    s3!,
    log!,
    leadService,
    funnelsDb!,
    crmDb!,
    apiDb!,
    transactionService,
    affiliatesDb!,
    checkoutService,
    getDispatcher!,
  )
  const cardService = new CardService(paymentsDb, subscriptionService)
  const gatewayService = new GatewayService(
    paymentsDb,
    productsDb!,
    affiliatesDb!,
    log!,
    buyerService,
    cardService,
    transactionService,
    checkoutService,
    subscriptionService,
    trackingService,
  )
  const checkoutInternalService = new CheckoutInternalService(
    db,
    queues!,
    redis!,
    leadService,
    subscriptionService,
    getDispatcher!,
    usersService,
  )
  const membershipService = new MembershipService()
  const sellerService = new SellerService(
    paymentsDb,
    gatewayService,
    getDispatcher!,
    gatewaySellerService,
  )
  const withdrawService = new WithdrawService(paymentsDb, getDispatcher!, log)
  const customCheckoutService = new CustomCheckoutService(paymentsDb, funnelsDb!, productsDb!)
  const dashboardService = new DashboardService(productsDb!)
  const reportsService = new ReportService(paymentsDb, productsDb!)
  const plansService = new PlansService(
    paymentsDb,
    crmDb!,
    apiDb!,
    flowsDb!,
    subscriptionService,
    gatewayService,
  )
  const autocompleteService = new AutocompleteService(db)

  buyerService.transactionsService = transactionService
  buyerService.subscriptionService = subscriptionService

  return {
    buyer: buyerService,
    card: cardService,
    checkout: checkoutService,
    checkoutInternal: checkoutInternalService,
    customCheckout: customCheckoutService,
    gateway: gatewayService,
    gatewaySeller: gatewaySellerService,
    gatewaySellerBankAccount: gatewaySellerBankAccountService,
    leads: leadService,
    membership: membershipService,
    seller: sellerService,
    split: splitService,
    subscription: subscriptionService,
    transaction: transactionService,
    withdraw: withdrawService,
    dashboard: dashboardService,
    tracking: trackingService,
    reports: reportsService,
    plans: plansService,
    autocomplete: autocompleteService,
    users: usersService,
  }
}
