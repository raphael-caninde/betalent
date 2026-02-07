import { randomUUID } from 'node:crypto'
import { sql } from 'kysely'
import { describe, expect, test } from 'vitest'
import { createServices } from '../../services.js'
import {
  apiDb,
  clickhouseDb,
  crmDb,
  db,
  eventsDb,
  flowsDb,
  funnelsDb,
  hermesDb,
  paymentsDb,
  productsDb,
} from '../../util/tests/databases.js'
import { createTestFastifyInstance } from '../../util/tests/fastify.js'

describe('Create lead by event', () => {
  test('Create lead by event', async () => {
    const ownerId = randomUUID()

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

    const { leadId } = await services.leads.createLeadByEvent({
      email: 'lead1@email.com',
      fullName: 'Lead 1',
      telephone: '123456789',
      ownerId,
    })

    expect(leadId).toBeDefined()

    // Check if the lead was created
    {
      const result = await crmDb
        .selectFrom('Leads')
        .selectAll()
        .where('Leads.id', '=', leadId)
        .executeTakeFirstOrThrow()

      const submissions = await crmDb
        .selectFrom('LeadSubmissions')
        .selectAll()
        .where('leadId', '=', leadId)
        .execute()

      expect(result.name).toBe('Lead 1')
      expect(result.email).toBe('lead1@email.com')
      expect(result.telephone).toBe('123456789')
      expect(submissions).toHaveLength(0)
    }

    // caso o evento seja disparado novamente, o lead não deve ser duplicado
    // devemos ter novas submissions

    // mesmo email
    {
      const newLead = await services.leads.createLeadByEvent({
        email: 'lead1@email.com',
        fullName: 'Outro Nome',
        telephone: '9 1111-1111',
        ownerId,
        utmCampaign: 'Outro Campaign',
        utmSource: 'Outro Source',
      })
      // O leadId deve ser o mesmo
      expect(leadId).toBe(newLead.leadId)

      {
        const lead = await crmDb
          .selectFrom('Leads')
          .selectAll()
          .where('Leads.id', '=', leadId)
          .executeTakeFirstOrThrow()

        const submissions = await crmDb
          .selectFrom('LeadSubmissions')
          .selectAll()
          .where('leadId', '=', leadId)
          .execute()

        expect(lead.name).toBe('Lead 1')
        expect(lead.email).toBe('lead1@email.com')
        expect(submissions).toHaveLength(1)
      }
    }
  })

  test('Create lead and apply tags by event', async () => {
    const ownerId = randomUUID()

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

    const { leadId } = await services.leads.createLeadByEvent({
      email: 'lead1@email.com',
      fullName: 'Lead 1',
      telephone: '123456789',
      tagNames: ['Tag1', 'Tag2'],
      visitorId: 'visitorId1',
      ownerId,
    })

    expect(leadId).toBeDefined()

    // Check if the lead was created
    {
      const result = await crmDb
        .selectFrom('Leads')
        .selectAll()
        .where('Leads.id', '=', leadId)
        .executeTakeFirstOrThrow()

      const tags = await crmDb
        .selectFrom('Tags')
        .select('id')
        .where('ownerId', '=', ownerId)
        .execute()

      const appliedTags = await crmDb
        .selectFrom('AppliedTags')
        .selectAll()
        .where(
          'tagId',
          'in',
          tags.map((t) => t.id),
        )
        .where('leadId', '=', leadId)
        .execute()

      expect(result.name).toBe('Lead 1')
      expect(result.email).toBe('lead1@email.com')
      expect(result.telephone).toBe('123456789')
      expect(appliedTags.length).toBe(tags.length)
      expect(appliedTags[0]?.tagId).toBe(tags[0]?.id)
      expect(appliedTags[1]?.tagId).toBe(tags[1]?.id)
    }

    // caso o evento seja disparado novamente, o lead não deve ser duplicado

    // mesmo email
    {
      const newLead = await services.leads.createLeadByEvent({
        email: 'lead1@email.com',
        fullName: 'Outro Nome',
        telephone: '9 1111-1111',
        tagNames: ['Tag1', 'Tag2', 'Tag3'],
        ownerId,
        visitorId: 'visitorId2',
      })
      // O leadId deve ser o mesmo
      expect(leadId).toBe(newLead.leadId)

      const result = await crmDb
        .selectFrom('Leads')
        .selectAll()
        .where('Leads.id', '=', leadId)
        .executeTakeFirstOrThrow()

      const tags = await crmDb
        .selectFrom('Tags')
        .select('id')
        .where('ownerId', '=', ownerId)
        .execute()

      const appliedTags = await crmDb
        .selectFrom('AppliedTags')
        .selectAll()
        .where(
          'tagId',
          'in',
          tags.map((t) => t.id),
        )
        .where('leadId', '=', leadId)
        .execute()

      expect(result.email).toBe('lead1@email.com')
      // dados nao foram alterados
      expect(result.name).toBe('Lead 1')
      expect(result.visitors).toHaveLength(1)

      expect(appliedTags.length).toBe(tags.length)
      expect(appliedTags[0]?.tagId).toBe(tags[0]?.id)
      expect(appliedTags[1]?.tagId).toBe(tags[1]?.id)
      expect(appliedTags[2]?.tagId).toBe(tags[2]?.id)
    }

    // caso o evento seja de update , o lead deve ser atualizado
    // mesmo email
    {
      await services.leads.updateLeadByEvent({
        email: 'lead1@email.com',
        fullName: 'Nome update',
        telephone: '9 1111-1111',
        tagNames: ['Tag1', 'Tag2', 'Tag3'],
        ownerId,
        visitorId: 'visitorId3',
      })

      const result = await crmDb
        .selectFrom('Leads')
        .selectAll()
        .where('Leads.id', '=', leadId)
        .executeTakeFirstOrThrow()

      const tags = await crmDb
        .selectFrom('Tags')
        .select('id')
        .where('ownerId', '=', ownerId)
        .execute()

      const appliedTags = await crmDb
        .selectFrom('AppliedTags')
        .selectAll()
        .where(
          'tagId',
          'in',
          tags.map((t) => t.id),
        )
        .where('leadId', '=', leadId)
        .execute()

      expect(result.name).toBe('Nome update')
      expect(result.email).toBe('lead1@email.com')
      expect(result.visitors).toHaveLength(2)
      expect(appliedTags.length).toBe(tags.length)
      expect(appliedTags[0]?.tagId).toBe(tags[0]?.id)
      expect(appliedTags[1]?.tagId).toBe(tags[1]?.id)
      expect(appliedTags[2]?.tagId).toBe(tags[2]?.id)
    }
  })

  test('should dispatch 2 events with the same lead email.', async () => {
    const ownerId = randomUUID()

    const app = await createTestFastifyInstance()

    const email = `${randomUUID()}@email.com`

    const eventsBeforeCreate = await eventsDb
      .selectFrom('Messages')
      .where('event', '=', 'crm.lead.created.v1')
      .where(sql<string>`payload->>'ownerId'`, '=', ownerId)
      .selectAll()
      .execute()

    expect(eventsBeforeCreate.length).toEqual(0)

    const lead = await app.crmServices.leads.createLeadByEvent({
      email,
      fullName: 'Lead 1',
      telephone: '123456789',
      ownerId,
    })

    /**
     * Primeira execução
     */
    await new Promise((resolve) => setTimeout(resolve, 1000))
    const eventsAfterFirstCreate = await eventsDb
      .selectFrom('Messages')
      .where('event', '=', 'crm.lead.created.v1')
      .where(sql<string>`payload->>'ownerId'`, '=', ownerId)
      .selectAll()
      .execute()

    expect(eventsAfterFirstCreate.length).toEqual(1)
    for (const event of eventsAfterFirstCreate) {
      const payload = event!.payload as any
      expect(payload.leadId).toEqual(lead.leadId)
    }

    /**
     * Segunda execução
     */
    await app.crmServices.leads.createLeadByEvent({
      email,
      fullName: 'Lead 1',
      telephone: '123456789',
      ownerId,
    })

    await new Promise((resolve) => setTimeout(resolve, 1000))
    const eventsAfterOneCreates = await eventsDb
      .selectFrom('Messages')
      .where('event', '=', 'crm.lead.created.v1')
      .where(sql<string>`payload->>'ownerId'`, '=', ownerId)
      .selectAll()
      .execute()

    const eventsAfterTwoCaptured = await eventsDb
      .selectFrom('Messages')
      .where('event', '=', 'crm.lead.captured.v1')
      .where(sql<string>`payload->>'ownerId'`, '=', ownerId)
      .selectAll()
      .execute()

    expect(eventsAfterOneCreates.length).toEqual(1)
    expect(eventsAfterTwoCaptured.length).toEqual(2)

    for (const event of eventsAfterTwoCaptured) {
      const payload = event!.payload as any
      expect(payload.leadId).toEqual(lead.leadId)
    }
  })
})
