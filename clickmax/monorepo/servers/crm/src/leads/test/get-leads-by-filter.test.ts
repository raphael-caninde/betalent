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
  test('should return leads by dateRange', async () => {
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

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const leads = await createFakeLeads(owner.id)

    const filteredLeads = await services.leads.getLeadsByFilter(
      {
        dateRange: {
          from: leads[3]!.createdAt,
          to: leads[5]!.createdAt,
        },
      },
      owner.id,
      { page: 1, perPage: 100 },
    )

    expect(filteredLeads).toHaveLength(3)
  })

  test('should return leads by utm_source', async () => {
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

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const leads = await createFakeLeads(owner.id)

    const filteredLeads = await services.leads.getLeadsByFilter(
      { utm_source: leads[3]!.email! },
      owner.id,
      { page: 1, perPage: 100 },
    )

    expect(filteredLeads).toHaveLength(1)
    expect(filteredLeads[0]!.id).toBe(leads[3]!.id)
  })

  test('should return leads with orderBy', async () => {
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

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const projectID = randomUUID()
    const leads = await createFakeLeads(owner.id, projectID)

    const filteredLeads = await services.leads.getLeadsByFilter(
      { projects: [projectID] },
      owner.id,
      { page: 1, perPage: 100 },
      { email: 'asc' },
    )

    expect(filteredLeads).toHaveLength(leads.length)

    expect(filteredLeads.map((l) => l.id).sort()).toStrictEqual(leads.map((l) => l.id).sort())
  })

  test('should return leads by include/exclude & searchText', async () => {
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

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const leads = await createFakeLeads(owner.id)

    const filteredLeads = await services.leads.getLeadsByFilter(
      {
        searchText: leads[3]!.name!,
        utm_source: leads[3]!.email!,
        includes: [leads[6]!.id],
        excludes: [leads[3]!.id],
      },
      owner.id,
      { page: 1, perPage: 100 },
    )

    expect(filteredLeads).toHaveLength(1)
    expect(filteredLeads[0]!.id).toBe(leads[6]!.id)
  })

  test('should return leads by projects', async () => {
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

    const leads = await createFakeLeads(company.id)

    const filteredLeads = await services.leads.getLeadsByFilter(
      {
        projects: [leads[4]?.projectId].filter((x): x is string => !!x),
        funnels: [leads[4]?.funnelId].filter((x): x is string => !!x),
        pages: [leads[4]?.pageId].filter((x): x is string => !!x),
      },
      company.id,
      { page: 1, perPage: 100 },
    )

    expect(filteredLeads).toHaveLength(1)
    expect(filteredLeads[0]!.id).toBe(leads[4]!.id)
  })

  test('should return leads by tags', async () => {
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

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const leads = await createFakeLeads(owner.id)

    // search with an unapplied tag
    const tag = await services.tags.createTag({ name: 'test', color: '#fffff' }, owner.id)

    let filteredLeads = await services.leads.getLeadsByFilter(
      {
        tags: [tag.id],
      },
      owner.id,
      { page: 1, perPage: 100 },
    )

    expect(filteredLeads).toHaveLength(0)

    // applies tags
    const leadIds = leads.map((l) => l.id)

    await services.tags.applyTagToLeads(leadIds, tag.id)

    filteredLeads = await services.leads.getLeadsByFilter(
      {
        tags: [tag.id],
      },
      owner.id,
      { page: 1, perPage: 100 },
    )

    expect(filteredLeads).toHaveLength(leads.length)
  })
})
