import { randomUUID } from 'node:crypto'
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

describe('dashboard crm', () => {
  test('dashboard crm', async () => {
    const setup = createServices(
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

    const owner = randomUUID()
    const fakeLeads = await createFakeLeads(
      owner,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      false,
    )

    const amountOfLeadSubmissionWithSameSource = 4
    for (let i = 0; i < amountOfLeadSubmissionWithSameSource; i++) {
      await crmDb
        .insertInto('LeadSubmissions')
        .values({
          utmCampaign: 'google',
          leadId: fakeLeads![0]!.id,
          utmContent: 'content',
          utmSource: 'landing page',
          utmMedium: 'email',
          utmTerm: 'term',
        })
        .execute()
    }

    for (const lead of fakeLeads) {
      await crmDb
        .insertInto('LeadSubmissions')
        .values({
          utmCampaign: 'google',
          leadId: lead.id,
          utmContent: 'content',
          utmSource: `utm-source-${Math.random().toString()}`,
          utmMedium: 'email',
          utmTerm: 'term',
        })
        .execute()
    }

    const result = await setup.analytics.getUtmMetrics(owner)
    expect(result.totalLeadsSubmission).toBe(
      amountOfLeadSubmissionWithSameSource + fakeLeads.length,
    )
    expect(result.utmTerm).toHaveLength(1)
    expect(result.utmCampaign).toHaveLength(1)
    expect(result.utmContent).toHaveLength(1)
    expect(result.utmMedium).toHaveLength(1)
    // 10 random characters + 1 landing-page
    expect(result.utmSource).toHaveLength(11)

    expect(result.utmCampaign[0]?.count).toBe(
      amountOfLeadSubmissionWithSameSource + fakeLeads.length,
    )
    expect(result.utmContent[0]?.count).toBe(
      amountOfLeadSubmissionWithSameSource + fakeLeads.length,
    )
    expect(result.utmMedium[0]?.count).toBe(amountOfLeadSubmissionWithSameSource + fakeLeads.length)
    expect(result.utmTerm[0]?.count).toBe(amountOfLeadSubmissionWithSameSource + fakeLeads.length)
    expect(result.utmSource.reduce((acc: any, t: any) => acc + t.count, 0)).toBe(
      amountOfLeadSubmissionWithSameSource + fakeLeads.length,
    )
    expect(Math.round(result.utmSource.reduce((acc: any, t: any) => acc + t.rate, 0))).toBe(1)
  })

  test('dashboard crm with nullable utms', async () => {
    const setup = createServices(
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

    const owner = randomUUID()
    const fakeLeads = await createFakeLeads(
      owner,
      undefined,
      undefined,
      undefined,
      undefined,
      undefined,
      false,
    )

    for (const lead of fakeLeads) {
      await crmDb
        .insertInto('LeadSubmissions')
        .values({
          utmCampaign: 'google',
          leadId: lead.id,
          utmContent: 'content',
          utmSource: `utm-source-${Math.random().toString()}`,
          utmMedium: 'email',
        })
        .execute()
    }

    await crmDb
      .insertInto('LeadSubmissions')
      .values({
        utmCampaign: 'google',
        leadId: fakeLeads[0]!.id!,
        utmContent: 'content',
        utmSource: `utm-source-${Math.random().toString()}`,
        utmMedium: 'email',
        utmTerm: 'defined-term',
      })
      .execute()

    const result = await setup.analytics.getUtmMetrics(owner)
    expect(result.totalLeadsSubmission).toBe(fakeLeads.length + 1)
    expect(result.utmTerm).toHaveLength(2)
    expect(result.utmTerm[0]?.value === null).toBe(true)
    expect(result.utmTerm[0]?.count).toBe(fakeLeads.length)
    expect(result.utmTerm[1]?.value === 'defined-term').toBe(true)
    expect(result.utmTerm[1]?.count).toBe(1)

    expect(Math.round(result.utmSource.reduce((acc: any, t: any) => acc + t.rate, 0))).toBe(1)
  })
})
