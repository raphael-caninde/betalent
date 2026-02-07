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
import { createFakeLeads } from '../../util/tests/leads.js'

describe('edit Lists', () => {
  test('should edit list', async () => {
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

    const leads = await createFakeLeads(owner.id)

    const lists = await services.lists.createList(
      {
        favorite: false,
        description: 'Test Description',
        filter: {
          utm_source: leads[3]!.email!,
        },
        name: 'Test List',
      },
      owner.id,
    )

    expect(lists).toBeDefined()
    expect(lists.favorite).toBe(false)
    expect(lists.description).toBe('Test Description')
    expect(lists.name).toBe('Test List')

    const result = await services.lists.updateList(
      lists.id,
      {
        favorite: true,
        description: 'description after edit',
        name: 'new name',
        filter: {
          utm_source: leads[1]!.email!,
        },
      },
      owner.id,
    )

    expect(result).toBeDefined()
    expect(result.favorite).toBe(true)
    expect(result.description).toBe('description after edit')
    expect(result.name).toBe('new name')
    expect(result.filter.utm_source).toBe(leads[1]!.email)
  })
})
