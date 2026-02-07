import type { Static } from '@sinclair/typebox'
import type { DateSchema } from '../../base/schema.js'
import type {
  IntervalRecurrenceSchema,
  PaymentsKyselyDb,
  SubscriptionsStatusSchema,
} from '../index.js'

type DatePeriodFilter = {
  from: Static<typeof DateSchema> | undefined
  to: Static<typeof DateSchema> | undefined
}

type NumberRangeFilter = {
  min?: number | undefined
  max?: number | undefined
}

/**
 * Cria uma query para retornar uma lista de buyers filtrados pelo periodo de sua última compra
 */
export function getBuyersWithLastPurchaseInPeriod(
  paymentsDb: PaymentsKyselyDb,
  ownerId: string,
  lastBuyPeriod: DatePeriodFilter,
) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
    .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
    .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
    .select(['Buyers.id as buyerId'])
    .where('GatewaySellers.sellerId', '=', ownerId)
    .where('GatewaySellers.deletedAt', 'is', null)
    .where('Transactions.status', '=', 'paid')
    .groupBy('Buyers.id')
    .$if(!!lastBuyPeriod.from, (qb) =>
      qb.having(({ fn }) => fn.max('Transactions.createdAt'), '>=', lastBuyPeriod.from!),
    )
    .$if(!!lastBuyPeriod.to, (qb) =>
      qb.having(({ fn }) => fn.max('Transactions.createdAt'), '<=', lastBuyPeriod.to!),
    )
}

export function getTransactionsCreatedInPeriod(
  paymentsDb: PaymentsKyselyDb,
  ownerId: string,
  transactionCreatedPeriod: DatePeriodFilter,
) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
    .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
    .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
    .select(['Transactions.id as transactionId'])
    .where('GatewaySellers.sellerId', '=', ownerId)
    .where('GatewaySellers.deletedAt', 'is', null)
    .where('Transactions.status', '=', 'paid')
    .groupBy('Transactions.id')
    .$if(!!transactionCreatedPeriod.from, (qb) =>
      qb.where('createdAt', '>=', transactionCreatedPeriod.from!),
    )
    .$if(!!transactionCreatedPeriod.to, (qb) =>
      qb.where('createdAt', '<=', transactionCreatedPeriod.to!),
    )
}

export function getSubscriptionsCreatedInPeriod(
  paymentsDb: PaymentsKyselyDb,
  ownerId: string,
  subscriptionCreatedPeriod: DatePeriodFilter,
) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
    .innerJoin('Subscriptions', 'Transactions.subscriptionId', 'Subscriptions.id')
    .select(['Subscriptions.id as subscriptionId'])
    .where('GatewaySellers.sellerId', '=', ownerId)
    .where('GatewaySellers.deletedAt', 'is', null)
    .where('Transactions.status', '=', 'paid')
    .groupBy('Subscriptions.id')
    .$if(!!subscriptionCreatedPeriod.from, (qb) =>
      qb.where('Subscriptions.createdAt', '>=', subscriptionCreatedPeriod.from!),
    )
    .$if(!!subscriptionCreatedPeriod.to, (qb) =>
      qb.where('Subscriptions.createdAt', '<=', subscriptionCreatedPeriod.to!),
    )
}

/**
 * Cria uma query para retornar uma lista de buyers filtrados pelo número de compras
 */
export function getBuyersWithNumberOfPurchases(
  paymentsDb: PaymentsKyselyDb,
  ownerId: string,
  numberOfPurchases: NumberRangeFilter,
) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
    .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
    .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
    .select(['Buyers.id as buyerId'])
    .where('GatewaySellers.sellerId', '=', ownerId)
    .where('GatewaySellers.deletedAt', 'is', null)
    .where('Transactions.status', '=', 'paid')
    .groupBy('Buyers.id')
    .$if(!!numberOfPurchases.min, (qb) =>
      qb.having(({ fn }) => fn.count('Transactions.id'), '>=', numberOfPurchases.min!),
    )
    .$if(!!numberOfPurchases.max, (qb) =>
      qb.having(({ fn }) => fn.count('Transactions.id'), '<=', numberOfPurchases.max!),
    )
}

/**
 * Cria uma query para retornar uma lista de buyers filtrados pelo valor de sua última compra
 */
export function getBuyersWithValueOfLastPurchase(
  paymentsDb: PaymentsKyselyDb,
  ownerId: string,
  valueOfLastPurchase: NumberRangeFilter,
) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
    .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
    .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
    .select(['Buyers.id as buyerId'])
    .where('GatewaySellers.sellerId', '=', ownerId)
    .where('GatewaySellers.deletedAt', 'is', null)
    .where('Transactions.status', '=', 'paid')
    .groupBy('Buyers.id')
    .$if(!!valueOfLastPurchase.min, (qb) =>
      qb.having(({ fn }) => fn.max('Transactions.amount'), '>=', valueOfLastPurchase.min!),
    )
    .$if(!!valueOfLastPurchase.max, (qb) =>
      qb.having(({ fn }) => fn.max('Transactions.amount'), '<=', valueOfLastPurchase.max!),
    )
}

/**
 * Cria uma query para retornar uma lista de buyers filtrados pelo valor médio gasto
 */
export function getBuyersWithAverageTicketValue(
  paymentsDb: PaymentsKyselyDb,
  ownerId: string,
  averageTicketValue: NumberRangeFilter,
) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
    .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
    .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
    .select(['Buyers.id as buyerId'])
    .where('GatewaySellers.sellerId', '=', ownerId)
    .where('GatewaySellers.deletedAt', 'is', null)
    .where('Transactions.status', '=', 'paid')
    .groupBy('Buyers.id')
    .$if(!!averageTicketValue.min, (qb) =>
      qb.having(({ fn }) => fn.avg('Transactions.amount'), '>=', averageTicketValue.min!),
    )
    .$if(!!averageTicketValue.max, (qb) =>
      qb.having(({ fn }) => fn.avg('Transactions.amount'), '<=', averageTicketValue.max!),
    )
}

/**
 * Cria uma query para retornar uma lista de buyers filtrados pelo valor do Life Time Value (LTV)
 */
export function getBuyersWithLifetimeValue(
  paymentsDb: PaymentsKyselyDb,
  ownerId: string,
  lifeTimeValue: NumberRangeFilter,
) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
    .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
    .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
    .select(['Buyers.id as buyerId'])
    .where('GatewaySellers.sellerId', '=', ownerId)
    .where('GatewaySellers.deletedAt', 'is', null)
    .where('Transactions.status', '=', 'paid')
    .groupBy('Buyers.id')
    .$if(!!lifeTimeValue.min, (qb) =>
      qb.having(({ fn }) => fn.sum('Transactions.amount'), '>=', lifeTimeValue.min!),
    )
    .$if(!!lifeTimeValue.max, (qb) =>
      qb.having(({ fn }) => fn.sum('Transactions.amount'), '<=', lifeTimeValue.max!),
    )
}

/**
 * Cria uma query para retornar uma lista de transações filtradas pelo status da assinatura
 */
export function getSubscriptionsByStatus(
  paymentsDb: PaymentsKyselyDb,
  ownerId: string,
  subscriptionStatus: SubscriptionsStatusSchema[],
) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
    .innerJoin('Subscriptions', 'Subscriptions.id', 'Transactions.subscriptionId')
    .select(['Subscriptions.id as subscriptionId'])
    .where('GatewaySellers.sellerId', '=', ownerId)
    .where('GatewaySellers.deletedAt', 'is', null)
    .where('Subscriptions.status', 'in', subscriptionStatus)
    .where('Transactions.status', '=', 'paid')
    .groupBy('Subscriptions.id')
}

/**
 * Cria uma query para retornar uma lista de transações filtradas pelo intervalo do plano da assinatura
 */
export function getTransactionsBySubscriptionPlan(
  paymentsDb: PaymentsKyselyDb,
  ownerId: string,
  subscriptionPlan: IntervalRecurrenceSchema[],
) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
    .innerJoin('Subscriptions', 'Transactions.subscriptionId', 'Subscriptions.id')
    .innerJoin('GatewayRecurrences', 'Subscriptions.gatewayRecurrenceId', 'GatewayRecurrences.id')
    .innerJoin('Recurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
    .select(['Transactions.id as transactionId'])
    .where('GatewaySellers.sellerId', '=', ownerId)
    .where('GatewaySellers.deletedAt', 'is', null)
    .where('Transactions.status', '=', 'paid')
    .groupBy('Transactions.id')
    .where(
      'Recurrences.interval',
      'in',
      subscriptionPlan.map((plan) => Number(plan)),
    )
}

export function getTransactionsPaidInPeriod(
  paymentsDb: PaymentsKyselyDb,
  ownerId: string,
  transactionPaidPeriod: DatePeriodFilter,
) {
  return paymentsDb
    .selectFrom('Transactions')
    .innerJoin('GatewaySellers', 'Transactions.gatewaySellerId', 'GatewaySellers.id')
    .innerJoin('GatewayBuyers', 'Transactions.gatewayBuyerId', 'GatewayBuyers.id')
    .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
    .innerJoin('TransactionHistories', 'Transactions.id', 'TransactionHistories.transactionId')
    .select(['Transactions.id as transactionId'])
    .where('GatewaySellers.sellerId', '=', ownerId)
    .where('GatewaySellers.deletedAt', 'is', null)
    .where('Transactions.status', '=', 'paid')
    .groupBy('Transactions.id')
    .$if(!!transactionPaidPeriod.from, (qb) =>
      qb
        .where('TransactionHistories.status', '=', 'paid')
        .where('TransactionHistories.createdAt', '>=', transactionPaidPeriod.from!),
    )
    .$if(!!transactionPaidPeriod.to, (qb) =>
      qb
        .where('TransactionHistories.status', '=', 'paid')
        .where('TransactionHistories.createdAt', '<=', transactionPaidPeriod.to!),
    )
}
