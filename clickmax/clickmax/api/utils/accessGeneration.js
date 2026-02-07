import { addDays, addMonths, isAfter } from 'date-fns'

export default function(scope) {
  return async function accessGeneration({ ownerId }) {
    const user = await scope.apiDb.selectFrom('Users').select('status').where('Users.id', '=', ownerId).executeTakeFirst()
    const subscriptions = await scope.paymentsDb
      .selectFrom('Buyers')
      .innerJoin('GatewayBuyers', 'Buyers.id', 'GatewayBuyers.buyer_id')
      .innerJoin('Subscriptions', 'GatewayBuyers.id', 'Subscriptions.gatewayBuyerId')
      .innerJoin('GatewayRecurrences', 'Subscriptions.gatewayRecurrenceId', 'GatewayRecurrences.id')
      .innerJoin('Recurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
      .select(['Recurrences.offerId', 'Subscriptions.status', 'Subscriptions.id as subscriptionId', 'Subscriptions.createdAt', 'Recurrences.gracePeriod'])
      .where('Buyers.id', '=', ownerId)
      .execute()

    const transactions = await scope.paymentsDb
      .selectFrom('Buyers')
      .innerJoin('GatewayBuyers', 'Buyers.id', 'GatewayBuyers.buyer_id')
      .innerJoin('Transactions', 'GatewayBuyers.id', 'Transactions.gatewayBuyerId')
      .select(['Transactions.offerId', 'Transactions.status', 'Transactions.subscriptionId', 'Transactions.createdAt', 'Transactions.transactionsIds'])
      .where('Buyers.id', '=', ownerId)
      .where('Transactions.subscriptionId', 'is', null)
      .execute()

    const subscriptionsAndTransactions = [...subscriptions, ...transactions]

    const offerIds = subscriptionsAndTransactions.map(({ offerId }) => offerId)

    if (!offerIds.length) {
      return { access: { legacy: true, status: user?.status, debug: 1 } }
    }

    // pega o tipo de offer do usuário, freemium, trial, anual, etc
    const offers = await scope.productsDb
      .selectFrom('Offers')
      .innerJoin('Products', 'Offers.productId', 'Products.id')
      .select([
        'Offers.id',
        'Offers.additionalInfo',
        'Offers.paymentMethods',
        'Offers.hash',
        'Products.name',
        'Products.id as productId',
      ])
      .where('Offers.id', 'in', offerIds)
      .where(eb => eb.ref('Offers.additionalInfo', '->').key('plan'), 'is not', null)
      .execute()

    if (offers.length) {
      const transactionsWithOffer = subscriptionsAndTransactions.map(({ offerId, status, subscriptionId, createdAt, gracePeriod }) => {
        const offer = offers.find(({ id }) => id === offerId)
        return {
          offerId,
          planName: offer?.name,
          planHash: offer?.hash,
          productId: offer?.productId,
          status,
          subscriptionId,
          createdAt,
          gracePeriod: gracePeriod || offer?.paymentMethods?.recurrence?.gracePeriod,
          features: offer?.additionalInfo?.plan,
        }
      })
      const paid = transactionsWithOffer.filter(({ status }) => ['active', 'paid'].includes(status))

      if (!paid.length) {
        const buyer = await scope.paymentsDb
          .selectFrom('Buyers')
          .select('Buyers.email')
          .where('Buyers.id', '=', ownerId)
          .executeTakeFirst()

        if (/@betalent\.tech|@bemobile\.tech|@bilhon\.tech|@bilhon\.com|@clickmax\.io|@sollostech\.com|@sbtecnologia\.com/.test(buyer?.email)) {
          // legacy são usuários de uma plataforma antiga que tem acesso liberado atualmente mas não pagam
          return { access: { legacy: true, status: user?.status, debug: 2 } }
        }

        const plansSubscriptionChanges = await scope.paymentsDb
          .selectFrom('PlansSubscriptionChanges')
          .where('status', 'in', ['pending', 'waitingTillExpiration'])
          .where('scheduledExpirationDate', 'is not', null)
          .where('ownerId', '=', ownerId)
          .selectAll()
          .execute()

        if (!plansSubscriptionChanges.length) {
          return null
        }

        const plansSubscriptionIds = plansSubscriptionChanges.map(({ subscriptionId }) => subscriptionId)

        paid.push(
          ...transactionsWithOffer.filter(({ subscriptionId }) => plansSubscriptionIds.includes(subscriptionId)),
        )

        if (!paid.length) {
          return null
        }
      }

      const addons = paid
        .filter(feature => feature.features?.type === 'addon')
        .reduce((acc, addon) => {
          return Object.keys(addon.features.items).reduce((innerAcc, key) => {
            innerAcc[key] = (innerAcc[key] || 0) + addon.features.items[key]
            return innerAcc
          }, acc)
        }, {})

      const plans = paid
        .filter(feature => feature.features?.type === 'plan')
        .sort((a, b) => a.features.priority - b.features.priority)

      const primaryPlan = plans[0]
      const secondaryPlans = plans.slice(1)

      // quando o usuário é legacy e compra algo que não é um plano, como um add on
      if (!primaryPlan) {
        return { access: { legacy: true, status: user?.status, debug: 3 } }
      }

      const secondaryPlansTypes = secondaryPlans.map(plan => plan.features.items.plan_type)
      const secondaryPlansIds = secondaryPlans.map(plan => plan.productId)

      const mergedFeatures = {
        ...primaryPlan.features,
        items: {
          ...primaryPlan.features.items,
          ...Object.keys(addons).reduce((acc, key) => {
            acc[key] = (typeof primaryPlan.features.items[key] === 'number')
              ? primaryPlan.features.items[key] + addons[key]
              : primaryPlan.features.items[key]
            return acc
          }, {}),
        },
      }

      let expireAt = primaryPlan.gracePeriod ? addDays(primaryPlan.createdAt, primaryPlan.gracePeriod) : addDays(primaryPlan.createdAt, 999) // TODO: remover isso após padronizar os casos da ticto
      let expired = transactions.some(transaction =>
        transaction.status !== 'paid' &&
      !transactions.some(t =>
        t.status === 'paid' &&
        t.transactionsIds.includes(transaction.id),
      ),
      )
      let trial = primaryPlan.features.withTrial

      if (primaryPlan?.subscriptionId) {
        const transactions = await scope.paymentsDb
          .selectFrom('Transactions')
          .select(['Transactions.id', 'Transactions.status', 'Transactions.createdAt', 'Transactions.offerId', 'Transactions.transactionsIds'])
          .where('Transactions.status', '!=', 'pending')
          .where('Transactions.subscriptionId', '=', primaryPlan.subscriptionId)
          .orderBy('Transactions.createdAt', 'desc')
          .execute()

        if (transactions.length) {
          const lastTransaction = transactions.find(t => t.transactionsIds.length === 0)
          const offer = offers.find(({ id }) => id === lastTransaction.offerId)
          const paidDebtIds = (transactions.filter(t => t.status === 'paid' && t.transactionsIds.length > 0)).flatMap(t => t.transactionsIds)
          const notPaidTransactions = transactions.filter(t => t.status !== 'paid' && !paidDebtIds.includes(t.id))

          expireAt = lastTransaction.status === 'paid' ? addMonths(lastTransaction.createdAt, offer?.paymentMethods?.credit?.installments ?? 1) : addDays(lastTransaction.createdAt, 14)
          expired = notPaidTransactions.length > 0

          // uncomment the following lines if bussiness logic is decided to forgive not paid old transactions

          // const lastTwoTransactions = transactions.slice(0, 2)
          // const hasRecentPayment = lastTwoTransactions[0]?.status === 'paid' || lastTwoTransactions[1]?.status === 'paid'
          // expired = hasRecentPayment
        } else {
          trial = true
        }
      }

      const today = new Date()
      const isPlanExpired = (expired || user?.status !== 'approved') && isAfter(today, expireAt)

      return {
        access: {
          legacy: false,
          features: mergedFeatures.items,
          manualUpgrade: mergedFeatures.onlyUpgrade,
          productId: primaryPlan.productId,
          mainPlan: primaryPlan.planName,
          mainPlanHash: primaryPlan.planHash === 'cx-mifge-6m' ? 'cx-funnelbuilder' : primaryPlan.planHash,
          mainPlanType: primaryPlan.features.feature,
          secondaryPlansTypes,
          secondaryPlansIds,
          expired: expired || user?.status !== 'approved',
          expireAt,
          isPlanExpired,
          trial,
        },
      }
    }

    return { access: { legacy: true, status: user?.status, debug: 4 } }
  }
}
