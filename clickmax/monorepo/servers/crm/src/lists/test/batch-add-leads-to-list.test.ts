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

describe('batch add leads to list', () => {
  test('should batch add leads to list', async () => {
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

    const listCreated = await services.lists.createList(
      {
        favorite: false,
        description: 'Test Description',
        filter: {
          excludes: [],
        },
        name: 'Test List',
      },
      owner.id,
    )
    expect(listCreated).toBeDefined()

    await services.lists.batchAddLeadsToLists([listCreated.id], null, owner.id)

    const list = await crmDb
      .selectFrom('Lists')
      .selectAll()
      .where('id', '=', listCreated.id)
      .where('ownerId', '=', owner.id)
      .executeTakeFirstOrThrow()

    expect(list.filter.includes).toHaveLength(leads.length)
    for (const lead of leads) {
      expect(list.filter.includes).toContain(lead.id)
    }
  })
})
