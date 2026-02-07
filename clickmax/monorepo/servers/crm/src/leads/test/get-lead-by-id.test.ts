import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
import { mockSchema } from '@clickmax/models/base'
import { PublicIngestLinksSchema } from '@clickmax/models/crm'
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

describe('getLeadById', () => {
  test('returns lead', async () => {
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

    const publicIngestLink = await crmDb
      .insertInto('PublicIngestLinks')
      .values(
        mockSchema(PublicIngestLinksSchema, {
          ownerId: company.id,
          urlToken: randomUUID(),
          active: true,
        }),
      )
      .returningAll()
      .executeTakeFirstOrThrow()

    const leadPayload = await crmDb
      .insertInto('Leads')
      .values({
        ownerId: company.id,
        email: 'get-lead-by-id@test.test',
        name: 'Test Test',
        telephone: '+5555555555',
        publicIngestLinkId: publicIngestLink.id,
        createdAt: new Date('2020-01-01'),
        visitors: [],
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const tag = await services.tags.createTag(
      {
        name: 'tagName',
        color: '000000',
      },
      company.id,
    )

    await services.tags.applyTagsToLead(leadPayload.id, [tag.id])

    const response = await services.leads.getLeadById(leadPayload.id, company.id)

    expect(response.id).toBe(leadPayload.id)
    expect(response.email).toBe(leadPayload.email)
    expect(response.name).toBe(leadPayload.name)
    expect(response.telephone).toBe(leadPayload.telephone)
    expect(response.tags).toMatchObject([
      {
        id: tag.id,
        name: tag.name,
        color: tag.color,
      },
    ])
    // createdAt é um exemplo com camelCase, logo testamos se o fix está sendo aplicado
    expect(response.createdAt.toISOString()).toBe(leadPayload.createdAt.toISOString())
  })
})
