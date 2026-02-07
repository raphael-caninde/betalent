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

describe('get validated email metrics crm', () => {
  test('get validated email metrics crm', async () => {
    const setup = createServices(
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
    await createFakeLeads(ownerId)
    await crmDb
      .insertInto('Leads')
      .values([
        {
          ownerId,
          email: null,
        },
        {
          ownerId,
          email: 'valid@email.com',
          emailStatus: 'valid',
          emailValidatedAt: new Date(),
        },
        {
          ownerId,
          email: 'invalid@gmail.com',
          emailStatus: 'invalid',
          emailValidatedAt: new Date(),
        },
      ])
      .execute()
    const result = await setup.analytics.getValidatedEmailsMetrics(ownerId)
    expect(result).toEqual({
      total: 13,
      metrics: {
        invalid: { count: 1, rate: 0.07692307692307693 },
        valid: { count: 1, rate: 0.07692307692307693 },
        pending: { count: 11, rate: 0.8461538461538461 },
      },
    })
  })
  test('get validated email metrics crm by list Id', async () => {
    const setup = createServices(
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
    await createFakeLeads(ownerId, projectId)
    const list = await crmDb
      .insertInto('Lists')
      .returningAll()
      .values({
        ownerId,
        name: 'list 1',
        description: 'list 1 description',
        filter: {
          projects: [projectId],
        },
      })
      .executeTakeFirstOrThrow()
    await crmDb
      .insertInto('Leads')
      .values([
        {
          ownerId,
          email: null,
          projectId,
        },
        {
          ownerId,
          email: 'valid@email.com',
          emailStatus: 'valid',
          emailValidatedAt: new Date(),
          projectId,
        },
        {
          ownerId,
          email: 'invalid@gmail.com',
          emailStatus: 'invalid',
          emailValidatedAt: new Date(),
          projectId,
        },
      ])
      .execute()

    // Fora da lista
    await crmDb
      .insertInto('Leads')
      .values([
        {
          ownerId,
          email: 'valid2@email.com',
          emailStatus: 'valid',
          emailValidatedAt: new Date(),
        },
        {
          ownerId,
          email: 'invalid2@gmail.com',
          emailStatus: 'invalid',
          emailValidatedAt: new Date(),
        },
      ])
      .execute()

    const result = await setup.analytics.getValidatedEmailsMetrics(ownerId, {}, list.id)
    const leadCount = await crmDb
      .selectFrom('Leads')
      .where('ownerId', '=', ownerId)
      .select((eb) => eb.fn.countAll().as('count'))
      .executeTakeFirstOrThrow()

    expect(Number(leadCount.count)).toEqual(15)
    expect(result).toEqual({
      total: 13,
      metrics: {
        invalid: { count: 1, rate: 0.07692307692307693 },
        valid: { count: 1, rate: 0.07692307692307693 },
        pending: { count: 11, rate: 0.8461538461538461 },
      },
    })
  })

  test('get validated email metrics crm with filter', async () => {
    const setup = createServices(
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
    await createFakeLeads(ownerId)
    await crmDb
      .insertInto('Leads')
      .values([
        {
          ownerId,
          email: 'valid@email.com',
          emailStatus: 'valid',
          emailValidatedAt: new Date(),
          createdAt: new Date('2000-01-01'),
        },
        {
          ownerId,
          email: 'invalid@gmail.com',
          emailStatus: 'invalid',
          emailValidatedAt: new Date(),
          createdAt: new Date('2000-01-01'),
        },
      ])
      .execute()

    const result = await setup.analytics.getValidatedEmailsMetrics(ownerId, {
      startDate: new Date('1999-01-01'),
      endDate: new Date('2001-01-02'),
    })

    const leadCount = await crmDb
      .selectFrom('Leads')
      .where('ownerId', '=', ownerId)
      .select((eb) => eb.fn.countAll().as('count'))
      .executeTakeFirstOrThrow()

    expect(Number(leadCount.count)).toEqual(12)

    expect(result).toEqual({
      total: 2,
      metrics: {
        invalid: { count: 1, rate: 0.5 },
        valid: { count: 1, rate: 0.5 },
        pending: { count: 0, rate: 0 },
      },
    })
  })
})
