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

describe('archiveLeads', () => {
  test('archive leads', async () => {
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
      2,
      undefined,
      undefined,
      undefined,
      true,
      false,
    )

    {
      const response = await services.leads.archiveLead(owner.id, leads[0]!.id)
      const archivedLead = await services.leads.getArchivedLeads({ page: 1, perPage: 10 }, owner.id)

      expect(response).toBe(true)
      expect(archivedLead.data[0]!.deletedAt).not.toBe(null)
      expect(leads[1]!.deletedAt).toBe(null)
    }
  })

  test('unarchive leads', async () => {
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
      2,
      undefined,
      undefined,
      undefined,
      true,
      true,
    )

    {
      const response = await services.leads.unarchiveLead(owner.id, leads[0]!.id)
      const unarchivedLead = await services.leads.getArchivedLeads(
        { page: 1, perPage: 10, orderBy: { deletedAt: 'desc' } },
        owner.id,
      )

      expect(response).toBe(true)
      expect(unarchivedLead.data[0]!.deletedAt).not.toBe(null)
      expect(unarchivedLead.data[0]!.id).not.toBe(leads[0]!.id)
      expect(leads[1]!.deletedAt).not.toBe(null)
    }
  })
})
