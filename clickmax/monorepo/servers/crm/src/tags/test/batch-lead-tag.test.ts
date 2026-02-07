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

describe('applyTagToLeads', () => {
  test('should batch apply tags to leads', async () => {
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
    const leadIds = leads.map((lead) => lead.id)

    const tags = await Promise.all([
      services.tags.createTag({ name: 'tag1' }, owner.id),
      services.tags.createTag({ name: 'tag2' }, owner.id),
      services.tags.createTag({ name: 'tag3' }, owner.id),
      services.tags.createTag({ name: 'tag4' }, owner.id),
    ])

    const response = await services.tags.batchApplyTagsToLeads(
      leadIds,
      tags.map((tag) => tag.id),
    )
    expect(response.applied).toBe(leadIds.length * tags.length)

    const tagsApplied = await crmDb
      .selectFrom('AppliedTags')
      .select('leadId')
      .where(
        'tagId',
        'in',
        tags.map((tag) => tag.id),
      )
      .where('leadId', 'in', leadIds)
      .execute()

    expect(tagsApplied).toHaveLength(leadIds.length * tags.length)
  })
})
