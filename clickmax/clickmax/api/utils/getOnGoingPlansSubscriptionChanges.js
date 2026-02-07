export default function(scope) {
  return async function getOnGoingPlansSubscriptionChanges({ ownerId }) {
    const plansSubscriptionChanges = await scope.paymentsDb
      .selectFrom('PlansSubscriptionChanges')
      .where('PlansSubscriptionChanges.ownerId', '=', ownerId)
      .selectAll()
      .execute()

    return plansSubscriptionChanges
  }
}
