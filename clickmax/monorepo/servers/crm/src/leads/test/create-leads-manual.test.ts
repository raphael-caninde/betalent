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
import type { CreateLeadManualSchema } from '../models.js'

describe('create lead manual', () => {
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

    const tag = await crmDb
      .insertInto('Tags')
      .values({
        ownerId: owner.id,
        name: 'Tag',
      })
      .returningAll()
      .execute()

    const payload: CreateLeadManualSchema = {
      email: `${randomUUID()}@example.com`,
      name: 'John Doe',
      telephone: '1234567890',
      tagIds: tag.map((t) => t.id),
    }

    const response = await services.leads.createLeadManual(payload, owner.id)

    expect(response.leadId).toBeDefined()

    const appliedTag = await crmDb
      .selectFrom('AppliedTags')
      .where('leadId', '=', response.leadId)
      .where('tagId', '=', tag[0]?.id!)
      .selectAll()
      .executeTakeFirst()

    expect(appliedTag?.tagId).toBe(tag[0]?.id)
  })

  test('create already email existed lead should throw it id', async () => {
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

    const freshPhone = '1234567890'
    const payload: CreateLeadManualSchema = {
      email: `${randomUUID()}@example.com`,
      name: 'John Doe',
      telephone: freshPhone,
    }

    const freshCreate = await services.leads.createLeadManual(payload, owner.id)
    expect(freshCreate.leadId).toBeDefined()

    {
      const { telephone } = await services.leads.getLeadById(freshCreate.leadId, owner.id)
      expect(telephone).toBe(freshPhone)
    }

    const changedPhone = '0987654321'
    await expect(
      services.leads.createLeadManual(
        {
          ...payload,
          telephone: changedPhone,
        },
        owner.id,
      ),
    ).rejects.toThrow(freshCreate.leadId)
  })

  test('not provide email OR telephone should throw ', async () => {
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

    const tag = await crmDb
      .insertInto('Tags')
      .values({
        ownerId: owner.id,
        name: 'Tag',
      })
      .returningAll()
      .execute()

    const payload: CreateLeadManualSchema = {
      name: 'John Doe',
      tagIds: tag.map((t) => t.id),
    }

    const response = services.leads.createLeadManual(payload, owner.id)
    await expect(response).rejects.toThrow()
  })
})
