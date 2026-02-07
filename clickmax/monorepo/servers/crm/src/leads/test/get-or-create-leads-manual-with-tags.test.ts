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
import type { GetOrCreateLeadManualWithTagNamesSchema } from '../models.js'

describe('get or create lead manual', () => {
  test('create lead with tags', async () => {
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

    const tagNames = ['Tag1', 'Tag2']

    const payload: GetOrCreateLeadManualWithTagNamesSchema = {
      lead: {
        email: `${randomUUID()}@example.com`,
        name: 'John Doe',
        telephone: '1234567890',
        utmCampaign: 'Campaign1',
        utmSource: 'Source1',
      },
      tagNames,
      ownerId: owner.id,
    }

    const response = await services.leads.getOrCreateLeadManualWithTagNames(payload)

    expect(response.leadId).toBeDefined()

    const tag = await crmDb
      .selectFrom('Tags')
      .where('ownerId', '=', owner.id)
      .where('name', '=', tagNames[0]!)
      .selectAll()
      .executeTakeFirstOrThrow()

    const appliedTag = await crmDb
      .selectFrom('AppliedTags')
      .where('leadId', '=', response.leadId)
      .where('tagId', '=', tag.id)
      .selectAll()
      .executeTakeFirst()

    const submission = await crmDb
      .selectFrom('LeadSubmissions')
      .where('leadId', '=', response.leadId)
      .selectAll()
      .executeTakeFirst()

    expect(appliedTag?.tagId).toBe(tag.id)
    expect(submission?.utmCampaign).toBe(payload.lead.utmCampaign)
    expect(submission?.utmSource).toBe(payload.lead.utmSource)
  })

  test('get lead with tags', async () => {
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

    const leadEmail = `${randomUUID()}@example.com`

    await crmDb
      .insertInto('Leads')
      .values({
        ownerId: owner.id,
        email: leadEmail,
        visitors: [],
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const tagNames = ['Tag1', 'Tag2']

    const payload: GetOrCreateLeadManualWithTagNamesSchema = {
      lead: {
        email: leadEmail,
      },
      ownerId: owner.id,
      tagNames,
    }

    const response = await services.leads.getOrCreateLeadManualWithTagNames(payload)

    expect(response.leadId).toBeDefined()

    const leadResponse = await crmDb
      .selectFrom('Leads')
      .where('ownerId', '=', owner.id)
      .where('id', '=', response.leadId)
      .selectAll()
      .executeTakeFirstOrThrow()

    expect(leadResponse.email).toBe(leadEmail)

    const tag = await crmDb
      .selectFrom('Tags')
      .where('ownerId', '=', owner.id)
      .selectAll()
      .executeTakeFirstOrThrow()

    const appliedTag = await crmDb
      .selectFrom('AppliedTags')
      .where('leadId', '=', response.leadId)
      .selectAll()
      .executeTakeFirst()

    expect(appliedTag?.tagId).toBe(tag.id)
  })
})
