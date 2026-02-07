import type { UserStatusSchema } from '@clickmax/models/api'
import type { ClickmaxKyselyDb } from '@clickmax/models/clickmax'
import type { Static } from '@sinclair/typebox'
import { addDays, addMonths, isAfter } from 'date-fns'
import { Env } from '../util/environment.js'
import { isValidTrustedEmail } from '../util/trusted-email.js'
import type { AccessSchema } from './models.js'

export class PlanService {
  constructor(private readonly db: ClickmaxKyselyDb) {}

  async generateAccessData(userId: string): Promise<AccessSchema> {
    const [user, subscriptions, transactions] = await Promise.all([
      this.db
        .selectFrom('api.Users')
        .select('status')
        .where('api.Users.id', '=', userId)
        .executeTakeFirstOrThrow(),

      this.db
        .selectFrom('payments.Buyers')
        .innerJoin('payments.GatewayBuyers', 'payments.Buyers.id', 'payments.GatewayBuyers.buyerId')
        .innerJoin(
          'payments.Subscriptions',
          'payments.GatewayBuyers.id',
          'payments.Subscriptions.gatewayBuyerId',
        )
        .innerJoin(
          'payments.GatewayRecurrences',
          'payments.Subscriptions.gatewayRecurrenceId',
          'payments.GatewayRecurrences.id',
        )
        .innerJoin(
          'payments.Recurrences',
          'payments.GatewayRecurrences.recurrenceId',
          'payments.Recurrences.id',
        )
        .select([
          'payments.Recurrences.offerId',
          'payments.Subscriptions.status',
          'payments.Subscriptions.id as subscriptionId',
          'payments.Subscriptions.createdAt',
          'payments.Recurrences.gracePeriod as gracePeriod',
        ])
        .where('payments.Buyers.id', '=', userId)
        .execute(),

      this.db
        .selectFrom('payments.Buyers')
        .innerJoin('payments.GatewayBuyers', 'payments.Buyers.id', 'payments.GatewayBuyers.buyerId')
        .innerJoin(
          'payments.Transactions',
          'payments.GatewayBuyers.id',
          'payments.Transactions.gatewayBuyerId',
        )
        .select([
          'payments.Transactions.id',
          'payments.Transactions.offerId',
          'payments.Transactions.status',
          'payments.Transactions.subscriptionId',
          'payments.Transactions.createdAt',
          'payments.Transactions.transactionsIds',
        ])
        .where('payments.Buyers.id', '=', userId)
        .execute(),
    ])

    const subscriptionsAndTransactions = [...subscriptions, ...transactions]
    const offerIds = subscriptionsAndTransactions.map(({ offerId }) => offerId)

    // Check if the user has any transaction or subscription with an offer ID
    if (!offerIds.length) {
      return { legacy: true, status: user.status, debug: 1 }
    }

    const offers = await this.db
      .selectFrom('products.Offers')
      .innerJoin('products.Products', 'products.Offers.productId', 'products.Products.id')
      .select([
        'products.Offers.id',
        'products.Offers.additionalInfo',
        'products.Offers.paymentMethods',
        'products.Offers.hash',
        'products.Products.name',
        'products.Products.id as productId',
      ])
      .where('products.Offers.id', 'in', offerIds)
      .where((eb) => eb.ref('products.Offers.additionalInfo', '->').key('plan'), 'is not', null)
      .execute()

    if (!offers.length) {
      return { legacy: true, status: user.status, debug: 4 }
    }

    // junta as transaçoes, offertas e assinaturas e cria um array com os valores necessários para o cálculo de expiração
    const transactionsWithOffer = subscriptionsAndTransactions.map(
      ({ offerId, status, subscriptionId, createdAt, ...rest }) => {
        const offer = offers.find(({ id }) => id === offerId)
        return {
          offerId,
          planName: offer?.name,
          planHash: offer?.hash,
          productId: offer?.productId,
          status,
          subscriptionId,
          createdAt,
          gracePeriod:
            'gracePeriod' in rest
              ? rest.gracePeriod
              : offer?.paymentMethods?.recurrence?.gracePeriod,
          features: offer?.additionalInfo?.plan,
        }
      },
    )

    // verifica se o usuario tem alguma transação ou assinatura paga
    const transactionsWithOfferPaid = transactionsWithOffer.filter(({ status }) =>
      ['active', 'paid'].includes(status),
    )

    if (!transactionsWithOfferPaid.length) {
      const buyer = await this.db
        .selectFrom('payments.Buyers')
        .select('payments.Buyers.email')
        .where('payments.Buyers.id', '=', userId)
        .executeTakeFirst()

      if (isValidTrustedEmail(buyer?.email)) {
        // Even without a paid transaction or subscription,
        // if the user belongs to a bypassed domain, they have legacy access
        return { legacy: true, status: user.status, debug: 2 }
      }

      const plansSubscriptionChanges = await this.db
        .selectFrom('payments.PlansSubscriptionChanges')
        .where('status', 'in', ['pending', 'waitingTillExpiration'])
        .where('scheduledExpirationDate', 'is not', null)
        .where('payments.PlansSubscriptionChanges.ownerId', '=', userId)
        .selectAll()
        .execute()

      if (!plansSubscriptionChanges.length) {
        // se o usuario nao tem assinatura pendente, ele tem acesso legacy
        return { legacy: true, status: user.status, debug: 2 }
      }

      const plansSubscriptionIds = plansSubscriptionChanges.map(
        ({ subscriptionId }) => subscriptionId,
      )

      const paid = transactionsWithOffer.filter(
        ({ subscriptionId }) => subscriptionId && plansSubscriptionIds.includes(subscriptionId),
      )

      if (!paid.length) {
        return { legacy: true, status: user.status, debug: 2 }
      }

      return this.buildAccessData(paid, [], user.status)
    }

    return this.buildAccessData(transactionsWithOfferPaid, transactions, user.status)
  }

  validateResource(
    access: AccessSchema,
    resource: keyof AccessSchema['features'],
    quantity = 1,
  ): boolean {
    if (access?.legacy) return true

    const features = access?.features
    const available = features?.[resource] ?? 0
    return available >= quantity
  }

  private async buildAccessData(
    paid: any[],
    allTransactions: any[],
    userStatus: Static<typeof UserStatusSchema>,
  ): Promise<AccessSchema> {
    const addons = paid
      .filter((feature) => feature.features?.type === 'addon')
      .reduce((acc, addon) => {
        return Object.keys(addon.features.items).reduce((innerAcc, key) => {
          innerAcc[key] = (innerAcc[key] || 0) + addon.features.items[key]
          return innerAcc
        }, acc)
      }, {})

    const plans = paid
      .filter((feature) => feature.features?.type === 'plan')
      .sort((a, b) => a.features.priority - b.features.priority)

    const primaryPlan = plans[0]
    const secondaryPlans = plans.slice(1)

    if (!primaryPlan) {
      return { legacy: true, status: userStatus, debug: 3 }
    }

    const secondaryPlansTypes = secondaryPlans.map((plan) => plan.features.items.plan_type)
    const secondaryPlansIds = secondaryPlans.map((plan) => plan.productId)

    const mergedFeatures = {
      ...primaryPlan.features,
      items: {
        ...primaryPlan.features.items,
        ...Object.keys(addons as any).reduce(
          (acc: Record<string, any>, key) => {
            acc[key] =
              typeof primaryPlan.features.items[key] === 'number'
                ? primaryPlan.features.items[key] + (addons as any)[key]
                : primaryPlan.features.items[key]
            return acc
          },
          {} as Record<string, any>,
        ),
      },
    }

    const { expireAt, expired, isPlanExpired, trial } = await this.calculatePlanExpiration(
      primaryPlan,
      userStatus,
      allTransactions,
    )

    return {
      legacy: false,
      features: mergedFeatures.items,
      manualUpgrade: mergedFeatures.onlyUpgrade,
      productId: primaryPlan.productId,
      mainPlan: primaryPlan.planName,
      mainPlanHash:
        primaryPlan.planHash === Env.CLICKMAX_MIFGE_PLAN
          ? Env.CLICKMAX_FUNNELBUILDER_PLAN
          : primaryPlan.planHash,
      mainPlanType: primaryPlan.features.feature,
      secondaryPlansTypes,
      secondaryPlansIds,
      expired: expired || userStatus !== 'approved',
      expireAt,
      isPlanExpired,
      trial,
      status: userStatus,
    }
  }

  /**
   * Calcula a expiração do plano baseado em free period, assinaturas e status do usuário
   */
  private async calculatePlanExpiration(
    primaryPlan: any,
    userStatus: Static<typeof UserStatusSchema>,
    allTransactions: any[],
  ): Promise<{
    expireAt: Date
    expired: boolean
    isPlanExpired: boolean
    trial: boolean
  }> {
    // Verificar transações não pagas globalmente (como no original)
    let expired = allTransactions.some(
      (transaction) =>
        transaction.status !== 'paid' &&
        !allTransactions.some(
          (t) => t.status === 'paid' && t.transactionsIds.includes(transaction.id),
        ),
    )

    // Cálculo inicial baseado no free period
    let expireAt = primaryPlan.gracePeriod
      ? addDays(primaryPlan.createdAt, primaryPlan.gracePeriod)
      : addDays(primaryPlan.createdAt, 999)

    let trial = primaryPlan.features.withTrial

    // Se tem subscriptionId, calcular baseado nas transações da assinatura
    if (primaryPlan?.subscriptionId) {
      const subscriptionExpiration = await this.calculateSubscriptionExpiration(
        primaryPlan.subscriptionId,
      )

      if (subscriptionExpiration) {
        expireAt = subscriptionExpiration.expireAt
        expired = subscriptionExpiration.expired
        trial = subscriptionExpiration.trial
      }
    }

    // Verificar se o plano está expirado baseado na data atual
    const today = new Date()
    const isPlanExpired = (expired || userStatus !== 'approved') && isAfter(today, expireAt)

    return {
      expireAt,
      expired: expired || userStatus !== 'approved',
      isPlanExpired,
      trial,
    }
  }

  /**
   * Calcula a expiração baseada nas transações de uma assinatura específica
   */
  private async calculateSubscriptionExpiration(subscriptionId: string): Promise<{
    expireAt: Date
    expired: boolean
    trial: boolean
  } | null> {
    const transactions = await this.db
      .selectFrom('payments.Transactions')
      .select([
        'payments.Transactions.id',
        'payments.Transactions.status',
        'payments.Transactions.createdAt',
        'payments.Transactions.offerId',
        'payments.Transactions.transactionsIds',
      ])
      .where('payments.Transactions.status', '!=', 'pending')
      .where('payments.Transactions.subscriptionId', '=', subscriptionId)
      .orderBy('payments.Transactions.createdAt', 'desc')
      .execute()

    if (!transactions.length) {
      return { expireAt: new Date(), expired: false, trial: true }
    }

    const lastTransaction = transactions.find((t) => t.transactionsIds.length === 0)
    if (!lastTransaction) {
      return null
    }

    // Buscar oferta para acessar paymentMethods
    const offer = await this.db
      .selectFrom('products.Offers')
      .select('paymentMethods')
      .where('id', '=', lastTransaction.offerId)
      .executeTakeFirst()

    // Calcular transações não pagas
    const paidDebtIds = transactions
      .filter((t) => t.status === 'paid' && t.transactionsIds.length > 0)
      .flatMap((t) => t.transactionsIds)
    const notPaidTransactions = transactions.filter(
      (t) => t.status !== 'paid' && !paidDebtIds.includes(t.id),
    )

    // Calcular data de expiração baseada no status da última transação
    const expireAt =
      lastTransaction?.status === 'paid'
        ? addMonths(
            lastTransaction.createdAt,
            (offer?.paymentMethods?.credit as any)?.installments ?? 1,
          )
        : addDays(lastTransaction?.createdAt!, 14)

    const expired = notPaidTransactions.length > 0

    return {
      expireAt,
      expired,
      trial: false,
    }
  }
}
