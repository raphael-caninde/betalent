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
import { createFakeOffers } from '../../util/tests/offers.js'

describe('get sales leads activity with orderbummp', () => {
  test('get sales leads activity', async () => {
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
    const projectId = randomUUID()

    const leads = await createFakeLeads(ownerId, null, 2, undefined)
    const offers = await createFakeOffers(ownerId, projectId, 2)

    {
      await services.leadsActivities.payments.registerCheckoutTransactionOrPageAccessOrSubscriptionActivities(
        {
          buyerEmail: 'test@test.com',
          buyerName: 'Test',
          leadId: leads[0]!.id,
          type: 'credit',
          offerId: offers[0]!.id,
          transactionId: randomUUID(),
          projectId: randomUUID(),
          ownerId,
          orderBumps: [offers[0]!.id, offers[1]!.id],
        },
        'checkoutTransactionPaid',
        'Checkout',
        'checkout.transaction.paid.v1',
        null,
      )

      const activities = await services.leadsActivities.listActivitiesWithEntitiesByLeadId(
        leads[0]!.id,
        ownerId,
      )

      // Esperado 3 atividades, pois o lead comprou 1 oferta principal + 2 orderBumps
      expect(activities.length).toBe(3)

      expect(activities[0]!.name).toBe('checkoutTransactionPaid')
      expect(activities[0]!.category).toBe('Checkout')
      expect(activities[0]!.leadId).toBe(leads[0]!.id)
      expect(activities[0]!.isOrderBump).toBe(true)
    }

    {
      await services.leadsActivities.payments.registerCheckoutTransactionOrPageAccessOrSubscriptionActivities(
        {
          buyerEmail: 'test2@test.com',
          buyerName: 'Test2',
          leadId: leads[1]!.id,
          type: 'credit',
          offerId: offers[0]!.id,
          transactionId: randomUUID(),
          projectId: randomUUID(),
          ownerId,
          orderBumps: [],
        },
        'checkoutTransactionPaid',
        'Checkout',
        'checkout.transaction.paid.v1',
        null,
      )

      const activities = await services.leadsActivities.listActivitiesWithEntitiesByLeadId(
        leads[1]!.id,
        ownerId,
      )

      expect(activities.length).toBe(1)

      expect(activities[0]!.name).toBe('checkoutTransactionPaid')
      expect(activities[0]!.category).toBe('Checkout')
      expect(activities[0]!.leadId).toBe(leads[1]!.id)
      expect(activities[0]!.isOrderBump).toBe(false)
    }
  })
})
