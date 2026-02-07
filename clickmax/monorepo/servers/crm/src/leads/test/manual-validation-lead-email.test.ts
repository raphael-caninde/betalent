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

describe.skip('manual validation', () => {
  test('manual validation with valid email', async () => {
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

    const lead = await crmDb
      .insertInto('Leads')
      .values({
        ownerId,
        name: 'Paulo Santana',
        email: 'paulo.artlab@gmail.com',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    expect(lead.emailStatus).toBe('pending')
    expect(lead.emailInvalidReason).toBe(null)
    expect(lead.emailValidatedAt).toBe(null)

    await services.leads.manualValidationLeadEmail(lead.id, ownerId)

    const updatedLead = await crmDb
      .selectFrom('Leads')
      .where('id', '=', lead.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(updatedLead.emailStatus).toBe('valid')
    expect(updatedLead.emailInvalidReason).toBe(null)
    expect(updatedLead.emailValidatedAt).not.toBe(null)
  })

  test('manual validation with invalid email', async () => {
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

    const lead = await crmDb
      .insertInto('Leads')
      .values({
        ownerId,
        name: 'Invalid Email',
        email: 'invalid@example.com',
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    expect(lead.emailStatus).toBe('pending')
    expect(lead.emailInvalidReason).toBe(null)
    expect(lead.emailValidatedAt).toBe(null)

    await services.leads.manualValidationLeadEmail(lead.id, ownerId)

    const updatedLead = await crmDb
      .selectFrom('Leads')
      .where('id', '=', lead.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(updatedLead.emailStatus).toBe('invalid')
    expect(updatedLead.emailInvalidReason).not.toBe(null)
    expect(updatedLead.emailValidatedAt).not.toBe(null)
    expect(updatedLead.emailInvalidReason).toBe('invalid - mailbox_not_found')
  })
})
