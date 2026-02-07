import { randomUUID } from 'node:crypto'
import { UsersSchema } from '@clickmax/models/api'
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
import { CreateLeadWithIngestTokenSchema } from '../models.js'

describe('createLeads', () => {
  test('should update lead createLeadFromIngestToken', async () => {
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
        visitors: [],
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const response = await services.leads.createLeadFromIngestToken(
      { ...payload, referer: '' },
      owner.id,
      publicIngestLink,
      undefined,
    )

    expect(response.leadId).toBe(lead.id)
  })

  test('should create lead', async () => {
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

    const payload = mockSchema(CreateLeadWithIngestTokenSchema)

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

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
        visitors: [],
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const response = await services.leads.createLeadFromIngestToken(
      payload,
      owner.id,
      publicIngestLink,
      undefined,
    )

    expect(response.leadId).toBe(lead.id)
  })
  test('should create lead and createLeadFromIngestToken utm and referer', async () => {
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

    const payload = mockSchema(CreateLeadWithIngestTokenSchema, {
      utmSource: undefined,
      utmMedium: undefined,
      utmCampaign: undefined,
      utmContent: undefined,
      utmTerm: undefined,
    })

    const response = await services.leads.createLeadFromIngestToken(
      payload,
      owner.id,
      publicIngestLink,
      undefined,
    )

    const lead = await crmDb
      .selectFrom('Leads')
      .where('id', '=', response.leadId)
      .executeTakeFirst()

    expect(lead).toBeDefined()
  })
})
