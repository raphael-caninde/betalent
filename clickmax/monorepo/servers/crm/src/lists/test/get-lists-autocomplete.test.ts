import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { PublicIngestLinksSchema } from '@clickmax/models/crm'
import { describe, expect, test } from 'vitest'
import { IngestTokenSchema } from '../../ingest/models.js'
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

describe('getListAutocompletes', () => {
  test('should return projects, tags and dates', async () => {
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
      .values({
        firstName: 'Test',
        lastName: 'User',
        email: `${randomUUID()}@test.test`,
        password: '123456',
      })
      .returning('id')
      .executeTakeFirstOrThrow()

    let autocomplete = await services.lists.getListAutocompletes(owner.id)

    expect(autocomplete).toStrictEqual({
      tags: [],
      projects: [],
      firstLeadDate: undefined,
      lastLeadDate: undefined,
      utm: {
        utmSource: [],
        utmMedium: [],
        utmCampaign: [],
        utmContent: [],
        utmTerm: [],
      },
    })

    const project = await apiDb
      .insertInto('Projects')
      .returning(['name', 'id'])
      .values({
        name: randomUUID(),
        ownerId: owner.id,
        slug: randomUUID(),
        setup: {
          confirmedWebhook: false,
          checkoutLink: null,
          useClickmaxDomain: false,
          funnelId: null,
        },
      })
      .executeTakeFirstOrThrow()

    const payload = mockSchema(IngestTokenSchema)

    const publicIngestLink = await crmDb
      .insertInto('PublicIngestLinks')
      .values(
        mockSchema(PublicIngestLinksSchema, {
          ownerId: owner.id,
          urlToken: randomUUID(),
          active: true,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const lead = await crmDb
      .insertInto('Leads')
      .values({
        ownerId: owner.id,
        email: payload.email,
        name: payload.name,
        telephone: payload.telephone,
        publicIngestLinkId: publicIngestLink.id,
        projectId: project.id,
        visitors: [],
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    autocomplete = await services.lists.getListAutocompletes(owner.id)

    expect(autocomplete).toStrictEqual({
      tags: [],
      projects: [project],
      firstLeadDate: lead.createdAt,
      lastLeadDate: lead.createdAt,
      utm: {
        utmSource: expect.any(Array),
        utmMedium: expect.any(Array),
        utmCampaign: expect.any(Array),
        utmContent: expect.any(Array),
        utmTerm: expect.any(Array),
      },
    })

    const tag = await crmDb
      .insertInto('Tags')
      .values({
        name: 'Test Tag',
        ownerId: owner.id,
      })
      .returning(['id', 'name'])
      .executeTakeFirstOrThrow()

    autocomplete = await services.lists.getListAutocompletes(owner.id)

    expect(autocomplete).toStrictEqual({
      tags: [tag],
      projects: [project],
      firstLeadDate: lead.createdAt,
      lastLeadDate: lead.createdAt,
      utm: {
        utmSource: expect.any(Array),
        utmMedium: expect.any(Array),
        utmCampaign: expect.any(Array),
        utmContent: expect.any(Array),
        utmTerm: expect.any(Array),
      },
    })
  })

  test("should  return disticts utms from owner's leads", async () => {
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

    await createFakeLeads(ownerId, undefined, 3)

    const { utm } = await services.lists.getListAutocompletes(ownerId)

    expect(utm).toBeDefined()
    expect(utm.utmSource).toHaveLength(3)
  })
  test("should  return utms from owner's leads", async () => {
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
        email: 'test-utm@bilhon.tech',
        name: `lead-name-${Math.random()}`,
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    await crmDb
      .insertInto('LeadSubmissions')
      .values({
        leadId: lead.id,
        utmSource: 'source teste',
        utmCampaign: 'campaign teste',
        utmContent: 'content teste',
        utmMedium: 'medium teste',
        utmTerm: 'term teste',
      })
      .executeTakeFirst()

    const { utm } = await services.lists.getListAutocompletes(ownerId)

    expect(utm).toBeDefined()
    expect(utm.utmSource[0]).toBe('source teste')
    expect(utm.utmCampaign[0]).toBe('campaign teste')
    expect(utm.utmContent[0]).toBe('content teste')
    expect(utm.utmMedium[0]).toBe('medium teste')
    expect(utm.utmTerm[0]).toBe('term teste')
  })
})
