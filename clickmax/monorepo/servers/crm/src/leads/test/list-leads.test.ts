import assert from 'node:assert'
import { randomUUID } from 'node:crypto'
import { mockSchema } from '@clickmax/models/base'
import { PublicIngestLinksSchema } from '@clickmax/models/crm'
import { GatewaySchema } from '@clickmax/models/payments'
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
import { createFakeOwnerAndSeller } from '../../util/tests/owner.js'

describe('listLeads', () => {
  test('returns leads ordered', async () => {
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

    const owner = await createFakeOwnerAndSeller()
    const leads = await createFakeLeads(owner.id, undefined, 10)
    // verifica se as leads esta ordenada pelo nome em ordem crescente
    {
      const response = await services.leads.listLeads(
        {
          page: 1,
          perPage: 10,
          orderBy: {
            name: 'asc',
          },
        },
        owner.id,
      )

      const leadsOrdered = leads.sort((a, b) =>
        a.name?.toLowerCase()! < b.name?.toLowerCase()! ? -1 : 1,
      )
      for (let i = 0; i < leadsOrdered.length; i++) {
        if (response.data[i]!.id !== leadsOrdered[i]!.id) {
          // Se a ordenação eventualmente falhar no CI, precisamos entender o motivo
          console.error('leadsOrdered', leadsOrdered)
          console.error('response.data', response.data)
        }
        expect(response.data[i]!.id).toBe(leadsOrdered[i]!.id)
      }
    }

    // verifica se as leads esta ordenada data em ordem decrescente
    {
      const response = await services.leads.listLeads(
        {
          page: 1,
          perPage: 10,
          orderBy: {
            createdAt: 'desc',
          },
        },
        owner.id,
      )
      const leadsOrdered = leads.sort((a, b) => b.createdAt!.getTime() - a.createdAt!.getTime())
      for (let i = 0; i < leadsOrdered.length; i++) {
        expect(response.data[i]!.id).toBe(leadsOrdered[i]!.id)
      }
    }
  })

  test('returns leads', async () => {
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

    const owner = await createFakeOwnerAndSeller()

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

    const leadPayload = await crmDb
      .insertInto('Leads')
      .values({
        ownerId: owner.id,
        email: 'list-leads@test.test',
        name: 'Test Test',
        telephone: '+5555555555',
        publicIngestLinkId: publicIngestLink.id,
        visitors: [],
        createdAt: new Date('2020-01-01'),
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const tag = await services.tags.createTag(
      {
        name: 'tagName',
        color: '000000',
      },
      owner.id,
    )

    await services.tags.applyTagsToLead(leadPayload.id, [tag.id])

    const response = await services.leads.listLeads({ page: 1, perPage: 10 }, owner.id)

    expect(response.meta.countItens).toBe(1)
    expect(response.meta.perPage).toBe(10)
    expect(response.data[0]!.id).toBe(leadPayload.id)
    expect(response.data[0]!.tags).toHaveLength(1)
    // createdAt é um exemplo com camelCase, logo testamos se o fix está sendo aplicado
    expect(response.data[0]?.createdAt.toISOString()).toBe(leadPayload.createdAt.toISOString())
  })

  test('returns leads by email', async () => {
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

    const owner = await createFakeOwnerAndSeller()

    for (const i of [1, 2]) {
      await createFakeLead(owner.id, `list-leads-by-email-${i}@test.test`)
    }

    const response = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        filter: {
          searchText: 'list-leads-by-email-1@test.test',
        },
      },
      owner.id,
    )

    expect(response.meta.countItens).toBe(1)
    expect(response.meta.perPage).toBe(10)
    expect(response.data[0]!.email).toBe('list-leads-by-email-1@test.test')
  })

  test('leads with empty email list', async () => {
    const totalAmountOfLeadsWithEmail = 12
    const totalAmountOfLeadsWithoutEmail = 6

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

    const owner = await createFakeOwnerAndSeller()

    const leadsWithEmail = Array.from({ length: totalAmountOfLeadsWithEmail }, () =>
      createFakeLead(owner.id),
    )
    const leadsWithoutEmail = Array.from({ length: totalAmountOfLeadsWithoutEmail }, () =>
      createFakeLead(owner.id, null),
    )
    await Promise.all([...leadsWithEmail, ...leadsWithoutEmail])

    /**
     * Por padrão, a listagem de leads não deve incluir leads sem email.
     * Para incluir leads sem email, deve-se passar o parâmetro needsEmail como true.
     */
    const [responseWithoutEmptyEmail, responseIncludingEmptyEmails] = await Promise.all([
      services.leads.listLeads({ page: 1, perPage: 10 }, owner.id),
      services.leads.listLeads({ page: 1, perPage: 10 }, owner.id, true, true),
    ])

    expect(responseWithoutEmptyEmail.meta.countItens).toBe(totalAmountOfLeadsWithEmail)
    expect(responseWithoutEmptyEmail.meta.perPage).toBe(10)

    expect(responseIncludingEmptyEmails.meta.countItens).toBe(
      totalAmountOfLeadsWithEmail + totalAmountOfLeadsWithoutEmail,
    )
    expect(responseIncludingEmptyEmails.meta.perPage).toBe(10)
  })

  test('leads with empty phone list', async () => {
    const totalAmountOfLeadsWithPhone = 12
    const totalAmountOfLeadsWithoutPhone = 6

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

    const owner = await createFakeOwnerAndSeller()

    const leadsWithPhone = Array.from({ length: totalAmountOfLeadsWithPhone }, () =>
      createFakeLead(owner.id),
    )
    const leadsWithoutPhone = Array.from({ length: totalAmountOfLeadsWithoutPhone }, () =>
      createFakeLead(owner.id, undefined, null),
    )
    await Promise.all([...leadsWithPhone, ...leadsWithoutPhone])

    /**
     * Por padrão, a listagem de leads não deve incluir leads sem email.
     * Para incluir leads sem email, deve-se passar o parâmetro needsEmail como true.
     */
    const [withoutEmptyPhone, withEmptyPhone] = await Promise.all([
      services.leads.listLeads({ page: 1, perPage: 10 }, owner.id),
      services.leads.listLeads({ page: 1, perPage: 10 }, owner.id, true, true),
    ])

    expect(withoutEmptyPhone.meta.countItens).toBe(totalAmountOfLeadsWithPhone)
    expect(withoutEmptyPhone.meta.perPage).toBe(10)

    expect(withEmptyPhone.meta.countItens).toBe(
      totalAmountOfLeadsWithPhone + totalAmountOfLeadsWithoutPhone,
    )
    expect(withEmptyPhone.meta.perPage).toBe(10)
  })

  test('leads with empty email and empty phone list', async () => {
    const totalAmountOfLeadsWithEmail = 12
    const totalAmountOfLeadsWithoutEmail = 6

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

    const owner = await createFakeOwnerAndSeller()

    const leadsWithEmail = Array.from({ length: totalAmountOfLeadsWithEmail }, () =>
      createFakeLead(owner.id),
    )
    const leadsWithoutEmail = Array.from({ length: totalAmountOfLeadsWithoutEmail }, () =>
      createFakeLead(owner.id, null, null),
    )
    await Promise.all([...leadsWithEmail, ...leadsWithoutEmail])

    /**
     * Por padrão, a listagem de leads não deve incluir leads sem email.
     * Para incluir leads sem email, deve-se passar o parâmetro needsEmail como true.
     */
    const [responseWithoutEmptyEmail, responseIncludingEmptyEmails] = await Promise.all([
      services.leads.listLeads({ page: 1, perPage: 10 }, owner.id),

      services.leads.listLeads({ page: 1, perPage: 10 }, owner.id, true, true),
    ])

    expect(responseWithoutEmptyEmail.meta.countItens).toBe(totalAmountOfLeadsWithEmail)
    expect(responseWithoutEmptyEmail.meta.perPage).toBe(10)

    expect(responseIncludingEmptyEmails.meta.countItens).toBe(
      totalAmountOfLeadsWithEmail + totalAmountOfLeadsWithoutEmail,
    )
    expect(responseIncludingEmptyEmails.meta.perPage).toBe(10)
  })

  test('returns leads ordered by updatedAt', async () => {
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

    const owner = await createFakeOwnerAndSeller()

    const lead1 = await createFakeLead(owner.id)
    const lead2 = await createFakeLead(owner.id)
    const lead3 = await createFakeLead(owner.id)

    // Update leads with different timestamps
    await Promise.all([
      crmDb
        .updateTable('Leads')
        .set({ updatedAt: new Date('2023-01-01') })
        .where('id', '=', lead1.id)
        .execute(),

      crmDb
        .updateTable('Leads')
        .set({ updatedAt: new Date('2023-01-02') })
        .where('id', '=', lead2.id)
        .execute(),

      crmDb
        .updateTable('Leads')
        .set({ updatedAt: new Date('2023-01-03') })
        .where('id', '=', lead3.id)
        .execute(),
    ])

    const response = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          updatedAt: 'desc',
        },
      },
      owner.id,
    )

    expect(response.data).toHaveLength(3)
    expect(response.data[0]!.id).toBe(lead3.id)
    expect(response.data[1]!.id).toBe(lead2.id)
    expect(response.data[2]!.id).toBe(lead1.id)

    for (const lead of response.data) {
      expect(lead.updatedAt).toBeDefined()
    }
  })

  test('list leads with tags and submission. Ensure that the leads are distinct', async () => {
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

    const owner = await createFakeOwnerAndSeller()

    const [lead] = await Promise.all([
      createFakeLead(owner.id),
      createFakeLead(owner.id),
      createFakeLead(owner.id),
    ])

    assert(lead)

    const [tag1, tag2] = await Promise.all([
      crmDb
        .insertInto('Tags')
        .values({
          ownerId: owner.id,
          name: 'Tag 1',
          color: '000000',
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
      crmDb
        .insertInto('Tags')
        .values({
          ownerId: owner.id,
          name: 'Tag 2',
          color: 'FFFFFF',
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    await Promise.all([
      crmDb
        .insertInto('LeadSubmissions')
        .values([
          {
            leadId: lead.id,
            utmCampaign: 'utmCampaign',
            utmContent: 'utmContent',
            utmMedium: 'utmMedium',
            utmSource: 'utmSource',
            utmTerm: 'utmTerm',
          },
          {
            leadId: lead.id,
            utmCampaign: 'utmCampaign',
            utmContent: 'utmContent',
            utmMedium: 'utmMedium',
            utmSource: 'utmSource',
            utmTerm: 'utmTerm',
          },
        ])
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    await Promise.all([
      crmDb
        .insertInto('AppliedTags')
        .values({
          leadId: lead.id,
          tagId: tag1.id,
        })
        .execute(),
      crmDb
        .insertInto('AppliedTags')
        .values({
          leadId: lead.id,
          tagId: tag2.id,
        })
        .execute(),
    ])

    {
      /// tags: [tag1.id, tag2.id]
      /// utm_campaign: 'utmCampaign'
      /// Esperado que tenha apenas um lead. Assegurado o distinct
      const response = await services.leads.listLeads(
        {
          page: 1,
          perPage: 10,
          filter: {
            utm_campaign: 'utmCampaign',
            tags: [tag1.id, tag2.id],
          },
        },
        owner.id,
      )
      expect(response.meta.countItens).toBe(1)
      expect(response.data).toHaveLength(1)

      const dblead = response.data.find((l) => l.id === lead.id)
      assert(dblead)
      expect(dblead.tags).toHaveLength(2)
      expect(dblead.tags.find((t) => t.id === tag1.id)).toBeDefined()
      expect(dblead.tags.find((t) => t.id === tag2.id)).toBeDefined()

      expect(dblead.submissions).toHaveLength(2)
      expect(dblead.submissions.find((s) => s.utmCampaign === 'utmCampaign')).toBeDefined()
    }
  })

  test('list leads with tags filter', async () => {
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

    const owner = await createFakeOwnerAndSeller()

    const [lead] = await Promise.all([
      createFakeLead(owner.id),
      createFakeLead(owner.id),
      createFakeLead(owner.id),
    ])

    assert(lead)

    const [tag1, tag2] = await Promise.all([
      crmDb
        .insertInto('Tags')
        .values({
          ownerId: owner.id,
          name: 'Tag 1',
          color: '000000',
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
      crmDb
        .insertInto('Tags')
        .values({
          ownerId: owner.id,
          name: 'Tag 2',
          color: 'FFFFFF',
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    await Promise.all([
      crmDb
        .insertInto('AppliedTags')
        .values({
          leadId: lead.id,
          tagId: tag1.id,
        })
        .execute(),
      crmDb
        .insertInto('AppliedTags')
        .values({
          leadId: lead.id,
          tagId: tag2.id,
        })
        .execute(),
    ])

    {
      /// tags: [tag1.id, tag2.id]
      /// Esperado que tenha apenas um lead. Assegurado o distinctOn('Leads.id')
      const response = await services.leads.listLeads(
        {
          page: 1,
          perPage: 10,
          filter: {
            tags: [tag1.id, tag2.id],
          },
        },
        owner.id,
      )
      expect(response.meta.countItens).toBe(1)
      expect(response.data).toHaveLength(1)

      const dblead = response.data.find((l) => l.id === lead.id)
      assert(dblead)
      expect(dblead.tags).toHaveLength(2)
      expect(dblead.tags.find((t) => t.id === tag1.id)).toBeDefined()
      expect(dblead.tags.find((t) => t.id === tag2.id)).toBeDefined()
    }

    /// Ensure page and per page are working
    {
      const response = await services.leads.listLeads(
        {
          page: 3,
          perPage: 1,
          filter: {},
          orderBy: {
            name: 'desc',
          },
        },
        owner.id,
      )
      expect(response.meta.countItens).toBe(3)
      expect(response.data).toHaveLength(1)
    }
  })

  test('returns leads with payments count', async () => {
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

    const owner = await db
      .insertInto('api.Users')
      .values({
        id: randomUUID(),
        active: true,
        email: `${randomUUID()}@test.test`,
        firstName: 'John',
        lastName: 'Doe',
        password: '123456',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const [lead1] = await createFakeLeads(owner.id, undefined, 10)

    const [product, gateway] = await Promise.all([
      db
        .insertInto('products.Products')
        .values({
          id: randomUUID(),
          name: `${randomUUID()}`,
          ownerId: owner.id,
          projectId: randomUUID(),
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('payments.Gateways')
        .values(mockSchema(GatewaySchema))
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    const offerId1 = randomUUID()
    const offerId2 = randomUUID()
    const offerId3 = randomUUID()
    const offerId4 = randomUUID()

    const [offer1, offer2, offer3, offer4] = await Promise.all([
      db
        .insertInto('products.Offers')
        .values({
          id: offerId1,
          hash: randomUUID(),
          currency: 'BRL',
          name: `${randomUUID()}`,
          originalPrice: 599,
          ownerId: owner.id,
          productId: product.id,
          type: 'course',
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('products.Offers')
        .values({
          id: offerId2,
          hash: randomUUID(),
          currency: 'BRL',
          name: `${randomUUID()}`,
          originalPrice: 100,
          ownerId: owner.id,
          productId: product.id,
          type: 'course',
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('products.Offers')
        .values({
          id: offerId3,
          hash: randomUUID(),
          currency: 'BRL',
          name: `${randomUUID()}`,
          originalPrice: 200,
          ownerId: owner.id,
          productId: product.id,
          type: 'course',
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('products.Offers')
        .values({
          id: offerId4,
          hash: randomUUID(),
          currency: 'BRL',
          name: `${randomUUID()}`,
          originalPrice: 200,
          ownerId: owner.id,
          productId: product.id,
          type: 'course',
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    const [buyer, seller] = await Promise.all([
      db
        .insertInto('payments.Buyers')
        .values({
          document: '1234567890',
          email: lead1!.email!,
          name: 'John Doe',
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('payments.Sellers')
        .values({
          id: owner.id,
          accountType: 'company',
          birthdate: '1990-01-01',
          email: lead1?.email!,
          firstName: 'John',
          document: '1234567890',
          lastName: 'Doe',
          mcc: 5812,
          statementDescriptor: 'Test',
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    const [gatewayBuyer, gatewaySeller] = await Promise.all([
      db
        .insertInto('payments.GatewayBuyers')
        .values({
          id: randomUUID(),
          externalId: randomUUID(),
          buyerId: buyer.id,
          gatewayId: gateway.id,
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
      db
        .insertInto('payments.GatewaySellers')
        .values({
          id: randomUUID(),
          sellerId: seller.id,
          gatewayId: gateway.id,
          externalId: randomUUID(),
          rate: 1,
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    await Promise.all([
      db
        .insertInto('payments.Transactions')
        .values({
          type: 'credit',
          orderBumpIds: [offer2.id, offer3.id, offer4.id],
          externalId: randomUUID(),
          gatewaySellerId: gatewaySeller.id,
          gatewayBuyerId: gatewayBuyer.id,
          offerId: offer1.id,
          gatewayBuyerCardId: null,
          amount: offer1.originalPrice,
          subscriptionId: null,
          status: 'paid',
          trackingId: null,
        })
        .returningAll()
        .executeTakeFirstOrThrow(),
    ])

    const response = await services.leads.listLeads(
      {
        page: 1,
        perPage: 10,
        orderBy: {
          name: 'asc',
        },
      },
      owner.id,
    )
    const dbLead = response.data.find((l) => l.id === lead1!.id)
    assert(dbLead)
    expect(dbLead.purchasesCount).toBe(1)
    expect(dbLead.lifetimeValue).toBe(
      offer1.originalPrice + offer2.originalPrice + offer3.originalPrice + offer4.originalPrice,
    )
    expect(dbLead.lastBuy).toBeDefined()
  })
})

async function createFakeLead(
  ownerId: string,
  defaultEmail?: string | null,
  defaultPhone?: string | null,
) {
  const email =
    typeof defaultEmail === 'undefined'
      ? `list-leads-by-email-xz-${Math.random()}@test.test`
      : defaultEmail
  const telephone = typeof defaultPhone === 'undefined' ? '+5555555555' : defaultPhone

  const publicIngestLink = await crmDb
    .insertInto('PublicIngestLinks')
    .values(
      mockSchema(PublicIngestLinksSchema, {
        ownerId: ownerId,
        urlToken: randomUUID(),
        active: true,
      }),
    )
    .returningAll()
    .executeTakeFirstOrThrow()

  const leadPayload = await crmDb
    .insertInto('Leads')
    .values({
      ownerId: ownerId,
      email,
      name: randomUUID(),
      telephone,
      publicIngestLinkId: publicIngestLink.id,
      visitors: [],
    })
    .returningAll()
    .executeTakeFirstOrThrow()

  return leadPayload
}
