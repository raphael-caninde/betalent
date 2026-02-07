import { format, addDays } from 'date-fns'

export const cluster = false
export const config = {
  repeat: {
    pattern: '0 0 11 * * *',
  },
}

export default ({ paymentsDb, queues, redis }) => {
  return async function() {
    const today = new Date()
    const todayDay = format(today, 'yyyy-MM-dd')
    const deadlineDate = format(addDays(today, 7), 'dd/MM/yyyy')
    const expirationDate = addDays(today, 7)

    const transactions = await paymentsDb
      .selectFrom('Transactions')
      .innerJoin('Subscriptions', 'Transactions.subscriptionId', 'Subscriptions.id')
      .innerJoin('GatewayBuyers', 'Subscriptions.gatewayBuyerId', 'GatewayBuyers.id')
      .innerJoin('Buyers', 'GatewayBuyers.buyerId', 'Buyers.id')
      .innerJoin('GatewayRecurrences', 'Subscriptions.gatewayRecurrenceId', 'GatewayRecurrences.id')
      .innerJoin('Recurrences', 'GatewayRecurrences.recurrenceId', 'Recurrences.id')
      .select(['Buyers.id as buyerId', 'Buyers.email as buyerEmail', 'Buyers.name as buyerName', 'Recurrences.offerId', 'Recurrences.gracePeriod'])
      .where('Transactions.status', '=', 'failed')
      .where('Transactions.createdAt', '>', todayDay)
      .execute()

    for (const subscription of transactions) {
      const userKey = `{clickmax-accounts}:user:${subscription.buyerId}`
      const userAccount = await redis.get(userKey)
      if (userAccount && JSON.parse(userAccount).access) {
        await redis.set(
          userKey,
          userAccount,
          'PX',
          expirationDate.getTime() - today.getTime(), // expiration in milliseconds (7 days)
        )
      }
      if (subscription.gracePeriod === 0) {
        queues.email.add(
          'planExpiredDetails',
          {
            email: subscription.buyerEmail,
            deadlineDate,
          },
        )
      } else {
        queues.email.add(
          'trialEnding',
          {
            email: subscription.buyerEmail,
            name: subscription.buyerName,
            remainingDays: 7,
          },
        )
      }
    }
  }
}
