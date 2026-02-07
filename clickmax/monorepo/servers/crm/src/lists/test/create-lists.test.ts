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

describe('createLists', () => {
  test('should create a list and attach its leadIds', async () => {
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

    const searchLeads = await services.leads.getLeadsByFilter(lists.filter, owner.id, {
      page: 1,
      perPage: 100,
    })

    expect(searchLeads).toHaveLength(1)
    expect(searchLeads[0]!.id).toBe(leads[3]!.id)
  })
})
