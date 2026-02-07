import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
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

describe('getList', () => {
  test('should return leads count', async () => {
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

    const company = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const apiUser = await apiDb
      .insertInto('Users')
      .values({
        firstName: 'Test',
        lastName: 'User',
        email: `${randomUUID()}@test.test`,
        password: '123456',
      })
      .returning('id')
      .executeTakeFirstOrThrow()

    const project = await apiDb
      .insertInto('Projects')
      .returning(['name', 'id'])
      .values({
        name: randomUUID(),
        ownerId: apiUser.id,
        slug: randomUUID(),
        setup: {
          confirmedWebhook: false,
          checkoutLink: null,
          useClickmaxDomain: false,
          funnelId: null,
        },
      })
      .executeTakeFirstOrThrow()

    const leads = await createFakeLeads(company.id, project.id)

    await crmDb
      .insertInto('Lists')
      .returning('id')
      .values({
        description: 'Test Description',
        name: 'Test List',
        ownerId: company.id,
        filter: { projects: [project.id] },
      })
      .executeTakeFirstOrThrow()

    const list = await services.lists.getLists({ page: 1, perPage: 10 }, company.id)

    expect(list.data[0]!.leadsCount).toBe(leads.length)
  })

  test('should return list by id', async () => {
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

    const company = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const apiUser = await apiDb
      .insertInto('Users')
      .values({
        firstName: 'Test',
        lastName: 'User',
        email: `${randomUUID()}@test.test`,
        password: '123456',
      })
      .returning('id')
      .executeTakeFirstOrThrow()

    const project = await apiDb
      .insertInto('Projects')
      .returning(['name', 'id'])
      .values({
        name: randomUUID(),
        ownerId: apiUser.id,
        slug: randomUUID(),
        setup: {
          confirmedWebhook: false,
          checkoutLink: null,
          useClickmaxDomain: false,
          funnelId: null,
        },
      })
      .executeTakeFirstOrThrow()

    const leads = await createFakeLeads(company.id, project.id)

    const list = await crmDb
      .insertInto('Lists')
      .returning('id')
      .values({
        description: 'Test Description',
        name: 'Test List',
        ownerId: company.id,
        filter: {
          projects: [project.id],
        },
      })
      .executeTakeFirstOrThrow()

    const result = await services.lists.getListById(list.id, company.id)

    expect(result).toBeDefined()
    expect(result.id).toBe(list.id)
    expect(result.filter.projects![0]!.name).toBe(project.name)
    expect(result.leadsCount).toBe(leads.length)
  })
})
