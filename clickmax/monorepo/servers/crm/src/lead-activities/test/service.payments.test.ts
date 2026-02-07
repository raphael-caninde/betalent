import { randomUUID } from 'node:crypto'
import { describe, expect, test } from 'vitest'
import { createServices } from '../../services.js'
import {
  apiDb,
  clickhouseDb,
  crmDb,
  db,
  flowsDb,
  funnelsDb,
  hermesDb,
  paymentsDb,
  productsDb,
} from '../../util/tests/databases.js'
import { createFakeLeads } from '../../util/tests/leads.js'

describe('register payments lead activity', () => {
  test('register checkout activity', async () => {
    const services = createServices(
      db,
      crmDb,
      apiDb,
      productsDb,
      hermesDb,
      paymentsDb,
      clickhouseDb,
      flowsDb,
      funnelsDb,
    )
    const ownerId = randomUUID()

    const leads = await createFakeLeads(ownerId, null, 1, undefined, 'test@test.com')

    await services.leadsActivities.payments.registerCheckoutTransactionOrPageAccessOrSubscriptionActivities(
      {
        buyerEmail: 'test@test.com',
        buyerName: 'Test',
        type: 'credit',
        offerId: randomUUID(),
        transactionId: randomUUID(),
        projectId: randomUUID(),
        ownerId,
      },
      'checkoutTransactionPaid',
      'Checkout',
      'checkout.transaction.paid.v1',
      null,
    )

    const activities = await services.leadsActivities.listActivitiesByLeadId(leads[0]!.id, ownerId)

    expect(activities.length).toBe(1)

    expect(activities[0]!.name).toBe('checkoutTransactionPaid')
    expect(activities[0]!.category).toBe('Checkout')
    expect(activities[0]!.leadId).toBe(leads[0]!.id)
  })
})
