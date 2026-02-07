import { randomUUID } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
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
import { createTestFastifyInstance } from '../../util/tests/fastify.js'
import { createFakeLeads } from '../../util/tests/leads.js'

describe('countLeadsByFilter', () => {
  test('should return the number of leads by filter', async () => {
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

    const count = await services.lists.countLeadsByFilter({ projects: [project.id] }, company.id)

    expect(count).toBe(leads.length)
  })

  test('e2e ensure type on querystring', async () => {
    const app = await createTestFastifyInstance()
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

    const [project1, project2] = await Promise.all([
      apiDb
        .insertInto('Projects')
        .returning(['name', 'id'])
        .values({
          name: randomUUID(),
          ownerId: apiUser.id,
          slug: randomUUID(),
        })
        .executeTakeFirstOrThrow(),
      apiDb
        .insertInto('Projects')
        .returning(['name', 'id'])
        .values({
          name: randomUUID(),
          ownerId: apiUser.id,
          slug: randomUUID(),
        })
        .executeTakeFirstOrThrow(),
    ])

    const leads1 = await createFakeLeads(apiUser.id, project1.id)
    const leads2 = await createFakeLeads(apiUser.id, project2.id)

    const [count1, count2, allLeadsCount] = await Promise.all([
      services.lists.countLeadsByFilter({ projects: [project1.id] }, apiUser.id),
      services.lists.countLeadsByFilter({ projects: [project2.id] }, apiUser.id),
      services.lists.countLeadsByFilter({ projects: [project1.id, project2.id] }, apiUser.id),
    ])

    expect(count1).toBe(leads1.length)
    expect(count2).toBe(leads2.length)
    expect(allLeadsCount).toBe(leads1.length + leads2.length)

    const res = await app.inject({
      method: 'GET',
      url: '/lists/count-by-filter',
      query: {
        projects: [project1.id, project2.id],
      },
      headers: {
        [TestUserHeader]: apiUser.id,
      },
    })

    expect(res.json()).toStrictEqual({ count: allLeadsCount })
  })
})
