import { randomUUID } from 'node:crypto'
import { TestUserHeader } from '@clickmax/auth'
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
import { createTestFastifyInstance } from '../../util/tests/fastify.js'
import { createFakeLeads } from '../../util/tests/leads.js'
import type { ListLeadsWithKanbanGroupedByTagsOutputSchema } from '../models.js'

describe('list leads kanban', () => {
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

    const owner = await apiDb
      .insertInto('Users')
      .values(mockSchema(UsersSchema))
      .returningAll()
      .executeTakeFirstOrThrow()

    const leads = await createFakeLeads(owner.id, undefined, 10)

    const [tag1, tag2] = await crmDb
      .insertInto('Tags')
      .values([
        {
          ownerId: owner.id,
          name: 'Tag1',
        },
        {
          ownerId: owner.id,
          name: 'Tag2',
        },
      ])
      .returningAll()
      .execute()

    const leads1 = leads.slice(0, 2)
    const leads2 = leads.slice(2)

    await crmDb
      .insertInto('AppliedTags')
      .values(leads1.map((a) => ({ leadId: a.id, tagId: tag1?.id! })))
      .execute()
    await crmDb
      .insertInto('AppliedTags')
      .values(leads2.map((a) => ({ leadId: a.id, tagId: tag2?.id! })))
      .execute()

    await Promise.all([
      services.leads.createKanbanSettings(
        {
          name: 'Teste',
          color: 'CCCDDD',
          description: 'Teste',
          tags: [tag1?.id!, tag2?.id!],
          isMain: true,
        },
        owner.id,
      ),
      services.leads.createKanbanSettings(
        {
          name: 'Teste 2',
          color: 'CCCDDD',
          description: 'Teste',
          tags: [tag1?.id!, tag2?.id!],
        },
        owner.id,
      ),
    ])

    const response = await services.leads.listKanbanSettings(owner.id)
    expect(response.length).toBe(2)
  })

  test('list kanban grouped by tags', async () => {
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

    const leads = await createFakeLeads(owner.id, undefined, 10)

    const [tag1, tag2] = await crmDb
      .insertInto('Tags')
      .values([
        {
          ownerId: owner.id,
          name: 'Tag1',
        },
        {
          ownerId: owner.id,
          name: 'Tag2',
        },
      ])
      .returningAll()
      .execute()

    const leads1 = leads.slice(0, 2)
    const leads2 = leads.slice(2)

    await crmDb
      .insertInto('AppliedTags')
      .values(leads1.map((a) => ({ leadId: a.id, tagId: tag1?.id! })))
      .execute()
    await crmDb
      .insertInto('AppliedTags')
      .values(leads2.map((a) => ({ leadId: a.id, tagId: tag2?.id! })))
      .execute()

    const response = await services.leads.listLeadsWithKanbanGroupedByTags(
      {
        page: 1,
        perPage: 10,
        tagIds: [tag1!.id, tag2!.id],
      },
      owner.id,
    )

    const [tagLead1, tagLead2] = response.data
    expect(tagLead1?.tagId).toEqual(tag1!.id)
    expect(tagLead1?.tagName).toEqual(tag1!.name)
    expect(tagLead1?.tagColor).toEqual(tag1!.color)
    expect(tagLead1?.totalLeads).toEqual(leads1.length)
    expect(tagLead1?.leads.length).toEqual(leads1.length)
    expect(tagLead1?.leads.map((l) => l.id)).toEqual(
      expect.arrayContaining(leads1.map((l) => l.id)),
    )

    expect(tagLead2?.tagId).toEqual(tag2!.id)
    expect(tagLead2?.tagName).toEqual(tag2!.name)
    expect(tagLead2?.tagColor).toEqual(tag2!.color)
    expect(tagLead2?.totalLeads).toEqual(leads2.length)
    expect(tagLead2?.leads.length).toEqual(leads2.length)
    expect(tagLead2?.leads.map((l) => l.id)).toEqual(
      expect.arrayContaining(leads2.map((l) => l.id)),
    )
  })

  test('e2e', async () => {
    const app = await createTestFastifyInstance()
    const owner = await db
      .insertInto('api.Users')
      .values({
        id: randomUUID(),
        email: `${randomUUID()}@test.com`,
        firstName: 'Test',
        lastName: 'Test',
        password: '123456',
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returningAll()
      .executeTakeFirstOrThrow()

    const leads = await createFakeLeads(owner.id, undefined, 10)

    const [tag1, tag2] = await db
      .insertInto('crm.Tags')
      .values([
        {
          ownerId: owner.id,
          name: 'Tag1',
        },
        {
          ownerId: owner.id,
          name: 'Tag2',
        },
      ])
      .returningAll()
      .execute()

    const leads1 = leads.slice(0, 2)
    const leads2 = leads.slice(2)

    await db
      .insertInto('crm.AppliedTags')
      .values(leads1.map((a) => ({ leadId: a.id, tagId: tag1?.id! })))
      .execute()
    await db
      .insertInto('crm.AppliedTags')
      .values(leads2.map((a) => ({ leadId: a.id, tagId: tag2?.id! })))
      .execute()

    await app.crmServices.leads.listLeadsWithKanbanGroupedByTags(
      {
        page: 1,
        perPage: 10,
        tagIds: [tag1!.id, tag2!.id],
      },
      owner.id,
    )

    const res = await app.inject({
      method: 'POST',
      url: '/leads/with-kanban-view-grouped-by-tags',
      body: {
        page: 1,
        perPage: 10,
        tagIds: [tag1!.id, tag2!.id],
      },
      headers: {
        [TestUserHeader]: owner.id,
      },
    })

    const response: { data: ListLeadsWithKanbanGroupedByTagsOutputSchema[] } =
      // ListLeadsWithKanbanGroupedByTagsOutputSchema
      res.json()

    expect(response.data).toHaveLength(2)

    const [tagLead1, tagLead2] = response.data

    expect(tagLead1?.tagId).toEqual(tag1!.id)
    expect(tagLead1?.tagName).toEqual(tag1!.name)
    expect(tagLead1?.tagColor).toEqual(tag1!.color)
    expect(tagLead1?.totalLeads).toEqual(leads1.length)

    expect(tagLead2?.tagId).toEqual(tag2!.id)
    expect(tagLead2?.tagName).toEqual(tag2!.name)
    expect(tagLead2?.tagColor).toEqual(tag2!.color)
    expect(tagLead2?.totalLeads).toEqual(leads2.length)
  })
})
