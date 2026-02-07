import { addDays, addMonths, isAfter } from 'date-fns'

export default async function(scope) {
  scope.get('/owners/:ownerId/access', {
    handler: show,
    onRequest: scope.authorize,
  })
}

/**
 *
 * @param {import('fastify').FastifyRequest} req
 * @returns
*/
async function show(req) {
  const { ownerId } = req.params
  const user = await req.server.apiDb.selectFrom('Users').select('status').where('Users.id', '=', ownerId).executeTakeFirst()
  const subscriptions = await req.server.paymentsDb
    .selectFrom('Buyers')
    .innerJoin('GatewayBuyers', 'Buyers.id', 'GatewayBuyers.buyer_id')
    .innerJoin('Subscriptions', 'GatewayBuyers.id', 'Subscriptions.gatewayBuyerId')
    .innerJoin('GatewayRecurrences', 'Subscriptions.gatewayRecurrenceId', 'GatewayRecurrences.id')
    .innerJoin('Recurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
    .select(['Recurrences.offerId', 'Subscriptions.status', 'Subscriptions.id as subscriptionId', 'Subscriptions.createdAt', 'Recurrences.gracePeriod'])
    .where('Buyers.id', '=', ownerId)
    .execute()

  const transactions = await req.server.paymentsDb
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
    return { access: { legacy: true, status: user?.status } }
  }

  // pega o tipo de offer do usuário, freemium, trial, anual, etc
  const offers = await req.server.productsDb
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
      const buyer = await req.server.paymentsDb
        .selectFrom('Buyers')
        .select('Buyers.email')
        .where('Buyers.id', '=', ownerId)
        .executeTakeFirst()

      if (/@betalent\.tech|@bemobile\.tech|@bilhon\.tech|@bilhon\.com|@clickmax\.io|@sollostech\.com|@sbtecnologia\.com/.test(buyer?.email)) {
        // legacy são usuários de uma plataforma antiga que tem acesso liberado atualmente mas não pagam
        return { access: { legacy: true, status: user?.status } }
      }

      return null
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
      return { access: { legacy: true, status: user?.status } }
    }

    const secondaryPlansTypes = secondaryPlans.map(plan => plan.features.items.plan_type)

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
      const transaction = await req.server.paymentsDb
        .selectFrom('Transactions')
        .select(['Transactions.id', 'Transactions.status', 'Transactions.createdAt', 'Transactions.offerId'])
        .where('Transactions.status', '!=', 'pending')
        .where('Transactions.subscriptionId', '=', primaryPlan.subscriptionId)
        .orderBy('Transactions.createdAt', 'desc')
        .executeTakeFirst()

      if (transaction) {
        const offer = offers.find(({ id }) => id === transaction.offerId)
        expireAt = transaction.status === 'paid' ? addMonths(transaction.createdAt, offer?.paymentMethods?.credit?.installments ?? 1) : addDays(transaction.createdAt, 14)
        expired = transaction.status === 'paid'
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
        mainPlanHash: primaryPlan.planHash,
        mainPlanType: primaryPlan.features.feature,
        secondaryPlansTypes,
        expired: expired || user?.status !== 'approved',
        expireAt,
        isPlanExpired,
        trial,
      },
    }
  }

  return { access: { legacy: true, status: user?.status } }
}
