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
import type { CreateManyLeadsManuallyWithTagNamesSchema } from '../models.js'

describe('create many leads manually', () => {
  test('create many leads with tags', async () => {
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

    const tagNames = [`Tag-${randomUUID()}`, `Tag-${randomUUID()}`]

    const emails = []
    for (let index = 0; index < 10; index++) {
      emails.push(`${randomUUID()}@example.com`)
    }

    const payload: CreateManyLeadsManuallyWithTagNamesSchema = {
      leads: emails.map((email) => ({
        email,
      })),
      tagNames,
      ownerId: owner.id,
    }

    const response = await services.leads.createManyLeadsManuallyWithTagNames(payload)

    expect(response.success).toBeDefined()

    const tags = await crmDb
      .selectFrom('Tags')
      .where('ownerId', '=', owner.id)
      .where('name', 'in', tagNames)
      .selectAll()
      .execute()

    const leads = await crmDb
      .selectFrom('Leads')
      .where('ownerId', '=', owner.id)
      .where('email', 'in', emails)
      .selectAll()
      .execute()

    const appliedTags = await crmDb
      .selectFrom('AppliedTags')
      .where(
        'leadId',
        'in',
        leads.map((l) => l.id),
      )
      .where(
        'tagId',
        'in',
        tags.map((t) => t.id),
      )
      .selectAll()
      .execute()

    expect(appliedTags.length).toBe(emails.length * tagNames.length)
  })
})
