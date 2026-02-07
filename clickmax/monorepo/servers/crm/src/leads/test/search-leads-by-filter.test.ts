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

describe('listLeadsByFilter', () => {
  test('should return paginates leads with a filter', async () => {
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

    const projectId = randomUUID()

    const leads = (await createFakeLeads(company.id, projectId)).sort(
      // @ts-expect-error
      (a, b) => b.createdAt - a.createdAt,
    )

    const filteredLeads1 = await services.leads.searchLeadsByFilter(
      { filter: { projects: [projectId] }, page: 1, perPage: 5 },
      company.id,
    )

    expect(filteredLeads1.meta).toStrictEqual({
      countItens: 10,
      countPages: 2,
      perPage: 5,
    })

    expect(filteredLeads1.data.map((d) => d.id)).toEqual(leads.slice(0, 5).map((d) => d.id))

    const filteredLeads2 = await services.leads.searchLeadsByFilter(
      { filter: { projects: [projectId] }, page: 2, perPage: 5 },
      company.id,
    )

    expect(filteredLeads2.meta).toStrictEqual({
      countItens: 10,
      countPages: 2,
      perPage: 5,
    })
    expect(filteredLeads2.data.map((d) => d.id)).toEqual(leads.slice(5, 10).map((d) => d.id))
  })
})
