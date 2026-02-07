import { randomUUID } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
import { kClickMaxEvent } from '@clickmax/base-events'
import { CrmLeadManualUpdatedV1 } from '@clickmax/crm-events'
import type { Static } from '@sinclair/typebox'
import { assert, describe, expect, test } from 'vitest'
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

describe('register crm lead activity', () => {
  test('register tag activity', async () => {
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

    const leads = await createFakeLeads(ownerId, null, 1)

    const tag = await services.tags.createTag(
      {
        name: 'Test Tag',
      },
      ownerId,
    )

    await services.leadsActivities.crm.registerLeadTagActivity(
      {
        leadId: leads[0]!.id,
        tagId: tag.id,
      },
      'tagApplied',
      'Tag',
      'crm.tag.lead.apply.v1',
      null,
    )

    const activities = await services.leadsActivities.listActivitiesByLeadId(leads[0]!.id, ownerId)

    expect(activities.length).toBe(1)

    expect(activities[0]!.name).toBe('tagApplied')
    expect(activities[0]!.category).toBe('Tag')
    if ('tag' in activities[0]!.meta) {
      expect(activities[0]!.meta.tag).toStrictEqual({
        id: tag.id,
        name: tag.name,
        color: tag.color,
      })
    } else {
      assert.fail('should have tag')
    }
  })

  test('register many tag2 activity', async () => {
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

    const leads = await createFakeLeads(ownerId, null, 2)

    const tags = await crmDb
      .insertInto('Tags')
      .values([
        {
          name: 'Test Tag 1',
          ownerId,
        },
        {
          name: 'Test Tag 2',
          ownerId,
        },
      ])
      .returningAll()
      .execute()

    await services.leadsActivities.crm.registerLeadTagActivity(
      {
        leadId: leads.map((lead) => lead.id),
        tagId: tags.map((tag) => tag.id),
      },
      'tagApplied',
      'Tag',
      'crm.tag.lead.apply.v1',
      null,
    )

    const activities = await crmDb
      .selectFrom('LeadActivity')
      .where(
        'leadId',
        'in',
        leads.map((lead) => lead!.id),
      )
      .selectAll()
      .execute()

    expect(activities.length).toBe(4)

    expect(activities[0]!.eventName).toBe('crm.tag.lead.apply.v1')
    expect(activities[0]!.name).toBe('tagApplied')
    expect(activities[0]!.category).toBe('Tag')
    expect((activities[0]!.meta as { tag: (typeof tags)[number] }).tag).toStrictEqual({
      id: tags[0]!.id,
      name: tags[0]!.name,
      color: tags[0]!.color,
    })
  })

  test('register tag activity', async () => {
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

    const leads = await createFakeLeads(ownerId, null, 1)

    const tag = await services.tags.createTag(
      {
        name: 'Test Tag',
      },
      ownerId,
    )

    await services.leadsActivities.crm.registerLeadTagActivity(
      {
        leadId: leads[0]!.id,
        tagId: tag.id,
      },
      'tagApplied',
      'Tag',
      'crm.tag.lead.apply.v1',
      null,
    )
    await services.leadsActivities.crm.registerLeadTagActivity(
      {
        leadId: leads[0]!.id,
        tagId: tag.id,
      },
      'tagApplied',
      'Tag',
      'crm.tag.lead.apply.v1',
      null,
    )
    await services.leadsActivities.crm.registerLeadTagActivity(
      {
        leadId: leads[0]!.id,
        tagId: tag.id,
      },
      'tagApplied',
      'Tag',
      'crm.tag.lead.apply.v1',
      null,
    )

    const activities = await services.leadsActivities.listActivitiesByLeadId(leads[0]!.id, ownerId)
    expect(activities.length).toBe(3)

    const app = await createTestFastifyInstance()

    const res = await app.inject({
      method: 'GET',
      url: `/leads/activities/${leads[0]!.id}`,

      headers: {
        [TestUserHeader]: ownerId,
      },
    })

    const data = await res.json()
    const [activity1, activity2, activity3] = data

    assert(activity1)
    assert(activity2)
    assert(activity3)

    expect(activity1.meta.leadId).toBe(leads[0]!.id)
    expect(activity1.meta.tagId).toBe(tag.id)
    expect(activity2.meta.leadId).toBe(leads[0]!.id)
    expect(activity2.meta.tagId).toBe(tag.id)
    expect(activity3.meta.leadId).toBe(leads[0]!.id)
    expect(activity3.meta.tagId).toBe(tag.id)
  })

  test('register lead manual updated activity', async () => {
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

    const leads = await createFakeLeads(ownerId, null, 1)

    const props: Static<typeof CrmLeadManualUpdatedV1> = {
      leadId: leads[0]!.id,
      ownerId,
      language: 'pt-BR',
      state: 'SP',
    }

    await services.leadsActivities.crm.registerLeadActivity(
      props,
      'leadUpdatedManual',
      'Lead',
      CrmLeadManualUpdatedV1[kClickMaxEvent],
    )
    const activities = await services.leadsActivities.listActivitiesByLeadId(leads[0]!.id, ownerId)

    expect(activities.length).toBe(1)
    expect(activities[0]!.name).toBe('leadUpdatedManual')
    expect(activities[0]!.category).toBe('Lead')
    expect(activities[0]!.eventName).toBe(CrmLeadManualUpdatedV1[kClickMaxEvent])
  })
})
