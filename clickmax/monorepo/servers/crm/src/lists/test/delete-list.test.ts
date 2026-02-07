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

describe('delete Lists', () => {
  test('should delete a list', async () => {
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

    const list = await services.lists.createList(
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

    expect(list).toBeDefined()

    const response = await services.lists.deleteListById(list.id, owner.id)

    const deletedList = await crmDb
      .selectFrom('Lists')
      .select(['id'])
      .where('id', '=', list.id)
      .executeTakeFirst()

    expect(response).toBeTruthy()
    expect(deletedList).toBeUndefined()
  })
})
