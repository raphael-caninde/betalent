import { randomUUID } from 'node:crypto'
import { text } from 'node:stream/consumers'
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

describe('generateLeadCsvStream', () => {
  test('should generate csv by filter', async () => {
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
    const projectId = randomUUID()
    const [lead1] = await createFakeLeads(ownerId, projectId, 10)
    const [tag1, tag2] = await crmDb
      .insertInto('Tags')
      .values([
        {
          name: 'tag1',
          color: '000000',
          ownerId,
        },
        {
          name: 'tag2',
          color: '000000',
          ownerId,
        },
      ])
      .returning(['id'])
      .execute()

    if (!tag1 || !tag2 || !lead1) {
      throw new Error('Failed to create tags or lead')
    }

    await crmDb
      .insertInto('LeadSubmissions')
      .values({
        leadId: lead1.id,
        utmCampaign: 'google',
        utmSource: 'google2',
        utmMedium: 'google3',
        utmContent: 'google4',
      })
      .execute()
    await crmDb
      .insertInto('AppliedTags')
      .values([
        {
          leadId: lead1!.id,
          tagId: tag1.id,
        },
        {
          leadId: lead1!.id,
          tagId: tag2.id,
        },
      ])
      .execute()

    const result = await text(
      services.leads.generateLeadCsvStream(
        {
          tags: [tag1.id, tag2.id],
          projects: [projectId],
        },
        ownerId,
      ),
    )

    expect(result).toContain(
      'nome,email,telefone,data,tags,utmSource,utmCampaign,utmContent,utmMedium,utmSource',
    )

    expect(result).toContain('tag1')
    expect(result).toContain('tag2')

    const result2 = await text(
      services.leads.generateLeadCsvStream(
        {
          projects: [randomUUID()],
        },
        ownerId,
      ),
    )

    const [header, ...rows] = result2.split('\n').filter((row) => !!row)
    expect(header).toContain(
      'nome,email,telefone,data,tags,utmSource,utmCampaign,utmContent,utmMedium,utmSource',
    )
    expect(rows.length).toEqual(0)
  })

  test('should ensure that lead will be exported if has tag or not', async () => {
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
    const [lead1, lead2] = await createFakeLeads(
      ownerId,
      null,
      10,
      undefined,
      undefined,
      undefined,
      false,
    )
    const [tag1, tag2] = await crmDb
      .insertInto('Tags')
      .values([
        {
          name: 'tag1',
          color: '000000',
          ownerId,
        },
        {
          name: 'tag2',
          color: '000000',
          ownerId,
        },
      ])
      .returning(['id'])
      .execute()

    if (!tag1 || !tag2 || !lead1) {
      throw new Error('Failed to create tags or lead')
    }

    await crmDb
      .insertInto('LeadSubmissions')
      .values({
        leadId: lead1.id,
        utmCampaign: 'google',
        utmSource: 'google2',
        utmMedium: 'google3',
        utmContent: 'google4',
      })
      .execute()
    await crmDb
      .insertInto('AppliedTags')
      .values([
        {
          leadId: lead1!.id,
          tagId: tag1.id,
        },
        {
          leadId: lead1!.id,
          tagId: tag2.id,
        },
        {
          leadId: lead2!.id,
          tagId: tag2.id,
        },
      ])
      .execute()

    {
      const result = await text(
        services.leads.generateLeadCsvStream(
          {
            tags: [tag2.id],
          },
          ownerId,
        ),
      )

      const [header, ...rest] = result.split('\n')
      expect(header).toContain(
        'nome,email,telefone,data,tags,utmSource,utmCampaign,utmContent,utmMedium,utmSource',
      )

      expect(rest.filter((row) => !!row).length).toBe(2)
      expect(result).toContain('tag1')
      expect(result).toContain('tag2')
    }

    {
      const result = await text(
        services.leads.generateLeadCsvStream(
          {
            utm_campaign: 'google',
          },
          ownerId,
        ),
      )

      const [header, ...rest] = result.split('\n')
      expect(header).toContain(
        'nome,email,telefone,data,tags,utmSource,utmCampaign,utmContent,utmMedium,utmSource',
      )

      expect(rest.filter((row) => !!row).length).toBe(1)
      expect(result).toContain('tag1')
      expect(result).toContain('tag2')
    }
  })

  test('should be able to list without filters', async () => {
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
    const [lead1, lead2] = await createFakeLeads(ownerId, null, 10)
    const [tag1, tag2, tag3] = await crmDb
      .insertInto('Tags')
      .values([
        {
          name: 'tag111',
          color: '000000',
          ownerId,
        },
        {
          name: 'tag222',
          color: '000000',
          ownerId,
        },
        {
          name: 'tag333',
          color: '000000',
          ownerId,
        },
      ])
      .returning(['id'])
      .execute()

    await crmDb
      .insertInto('AppliedTags')
      .values([
        {
          leadId: lead1!.id,
          tagId: tag1!.id,
        },
        {
          leadId: lead1!.id,
          tagId: tag2!.id,
        },
        {
          leadId: lead1!.id,
          tagId: tag3!.id,
        },
        {
          leadId: lead2!.id,
          tagId: tag2!.id,
        },
      ])
      .execute()

    const result = await text(services.leads.generateLeadCsvStream({}, ownerId))

    const [header, ...rows] = result.split('\n').filter((row) => !!row)
    expect(header).toContain(
      'nome,email,telefone,data,tags,utmSource,utmCampaign,utmContent,utmMedium,utmSource',
    )

    expect(rows.length).toBe(10)
    expect(
      rows.some((row) => row.includes('tag111')) &&
        rows.some((row) => row.includes('tag222')) &&
        rows.some((row) => row.includes('tag333')),
    ).toBeTruthy()
  })

  test('should be able to export full detailed leads csv', async () => {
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

    const amountOfLeads = 10
    const ownerId = randomUUID()
    await createFakeLeads(ownerId, null, amountOfLeads)

    const result = await text(services.leads.generateFullDetailedLeadsCsv({}, ownerId))

    const [header, ...lines] = result.split('\n')
    expect(header).toContain(
      [
        'ID',
        'Nome',
        'Email',
        'Telefone',
        'Documento',
        'Cidade',
        'Estado',
        'Endereço',
        'Data de criação',
        'Status',
        'Tags',
        'Last Buy Price',
        'Purchases Count',
        'Products Count',
        'Lifetime Value',
        'Ticket Average',
        'Last Buy Date',
      ].join(','),
    )

    expect(lines.length).toBe(amountOfLeads + 1)
  })
})
