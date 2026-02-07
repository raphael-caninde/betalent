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

describe('getArchiveLeads', () => {
  test('returns archived leads ordered', async () => {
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

    const leads = await createFakeLeads(
      owner.id,
      undefined,
      10,
      undefined,
      undefined,
      undefined,
      true,
      true,
    )

    // verifica se as leads esta ordenada pelo nome em ordem crescente
    {
      const response = await services.leads.getArchivedLeads(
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
      const response = await services.leads.getArchivedLeads(
        {
          page: 1,
          perPage: 10,
          orderBy: {
            deletedAt: 'desc',
          },
        },
        owner.id,
      )
      const leadsOrdered = leads.sort((a, b) => b.deletedAt!.getTime() - a.deletedAt!.getTime())
      for (let i = 0; i < leadsOrdered.length; i++) {
        expect(response.data[i]!.id).toBe(leadsOrdered[i]!.id)
      }
    }
  })

  test('returns archived leads by email', async () => {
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

    for (const i of [1, 2]) {
      await createFakeLeads(
        owner.id,
        undefined,
        1,
        undefined,
        `list-leads-by-email-${i}@test.test`,
        undefined,
        true,
        true,
      )
    }

    const response = await services.leads.getArchivedLeads(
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
})
